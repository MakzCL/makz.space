//! A small logger: `quasar.log` in the app data folder (trimmed at start
//! when large) plus stderr. Its tail goes into Copy diagnostics.

use std::io::Write;
use std::path::PathBuf;
use std::sync::OnceLock;

use parking_lot::Mutex;

static FILE: OnceLock<Mutex<std::fs::File>> = OnceLock::new();
static PATH: OnceLock<PathBuf> = OnceLock::new();

struct Logger;

impl log::Log for Logger {
    fn enabled(&self, m: &log::Metadata) -> bool {
        // our crates at info, everything else only when it warns
        m.level() <= log::Level::Warn || (m.target().starts_with("quasar") && m.level() <= log::Level::Info)
    }
    fn log(&self, r: &log::Record) {
        if !self.enabled(r.metadata()) {
            return;
        }
        let secs = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_secs()).unwrap_or(0);
        let line = format!("{secs} {:<5} {}: {}\n", r.level(), r.target(), r.args());
        eprint!("{line}");
        if let Some(f) = FILE.get() {
            let _ = f.lock().write_all(line.as_bytes());
        }
    }
    fn flush(&self) {}
}

pub fn init(dir: PathBuf) {
    let _ = std::fs::create_dir_all(&dir);
    let path = dir.join("quasar.log");
    // keep it small: start over past 1 MB
    if std::fs::metadata(&path).map(|m| m.len() > 1 << 20).unwrap_or(false) {
        let _ = std::fs::remove_file(&path);
    }
    if let Ok(f) = std::fs::OpenOptions::new().create(true).append(true).open(&path) {
        let _ = FILE.set(Mutex::new(f));
    }
    let _ = PATH.set(path);
    let _ = log::set_logger(&Logger);
    log::set_max_level(log::LevelFilter::Info);
    log::info!("QUASAR {} starting on {}", env!("CARGO_PKG_VERSION"), std::env::consts::OS);
}

pub fn tail(n: usize) -> Vec<String> {
    let Some(p) = PATH.get() else { return Vec::new() };
    let text = std::fs::read_to_string(p).unwrap_or_default();
    let lines: Vec<&str> = text.lines().collect();
    lines[lines.len().saturating_sub(n)..].iter().map(|s| s.to_string()).collect()
}
