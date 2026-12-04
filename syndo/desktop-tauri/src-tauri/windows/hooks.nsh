; SEND installer hooks (Tauri NSIS).
;
; Moving from the old Electron build: its updater runs this installer as
;   SEND-Setup-x.exe --updated /S --force-run
; so before installing we quietly remove the Electron copy (its uninstaller keeps user data),
; and afterwards start SEND again when --force-run was given.
; Electron's per-user install is registered under HKCU\Software\{appGuid}, where appGuid is
; electron-builder's UUIDv5 of the old appId "space.makz.syndo".
!define SEND_ELECTRON_KEY "Software\18ed92ce-f809-57dd-9069-2046a5d30b3c"

!macro NSIS_HOOK_PREINSTALL
  ReadRegStr $R8 HKCU "${SEND_ELECTRON_KEY}" "InstallLocation"
  ${If} $R8 != ""
  ${AndIf} ${FileExists} "$R8\Uninstall SEND.exe"
  ${AndIf} $R8 != $INSTDIR
    DetailPrint "Removing the previous SEND (Electron) build from $R8"
    nsis_tauri_utils::KillProcessCurrentUser "SEND.exe"
    Pop $R9
    Sleep 600
    ExecWait '"$R8\Uninstall SEND.exe" /currentuser /S _?=$R8'
    RMDir /r "$R8"
    DeleteRegKey HKCU "${SEND_ELECTRON_KEY}"
  ${EndIf}
!macroend

; Windows keeps the icon of a taskbar pin, and of other shortcuts, in its own cache, and never looks at the app again
; on its own: after an update with a new icon, a pin (even one left by the old Electron build, which used the same app
; id) can keep showing the old picture. So after installing: point SEND pins at this copy and tag them with SEND's app
; id, tell Windows these files and their icons changed, and refresh its icon cache.
!define SEND_PINS "$APPDATA\Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar"
!macro SEND_REFRESH_PIN name
  ${If} ${FileExists} "${SEND_PINS}\${name}.lnk"
    DetailPrint "Updating the taskbar pin ${name}"
    CreateShortcut "${SEND_PINS}\${name}.lnk" "$INSTDIR\${MAINBINARYNAME}.exe" "" "$INSTDIR\${MAINBINARYNAME}.exe" 0
    !insertmacro SetLnkAppUserModelId "${SEND_PINS}\${name}.lnk"
    System::Call 'shell32::SHChangeNotify(i 0x00002000, i 0x0005, w "${SEND_PINS}\${name}.lnk", p 0)'
  ${EndIf}
!macroend
!macro SEND_REFRESH_ICONS
  !insertmacro SEND_REFRESH_PIN "${PRODUCTNAME}"
  !insertmacro SEND_REFRESH_PIN "Syndo"
  ; SHCNE_UPDATEITEM for the app and its shortcuts, then SHCNE_ASSOCCHANGED: Windows reloads their icons.
  System::Call 'shell32::SHChangeNotify(i 0x00002000, i 0x0005, w "$INSTDIR\${MAINBINARYNAME}.exe", p 0)'
  System::Call 'shell32::SHChangeNotify(i 0x00002000, i 0x0005, w "$SMPROGRAMS\${PRODUCTNAME}.lnk", p 0)'
  System::Call 'shell32::SHChangeNotify(i 0x00002000, i 0x0005, w "$DESKTOP\${PRODUCTNAME}.lnk", p 0)'
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0x1000, p 0, p 0)'
  ; Windows 10/11: rebuild the user's icon cache (quietly; does nothing where it isn't available).
  ${If} ${FileExists} "$SYSDIR\ie4uinit.exe"
    nsExec::Exec '"$SYSDIR\ie4uinit.exe" -show'
    Pop $R9
  ${EndIf}
!macroend

!macro NSIS_HOOK_POSTINSTALL
  !insertmacro SEND_REFRESH_ICONS
  ${GetOptions} $CMDLINE "--force-run" $R9
  ${IfNot} ${Errors}
    nsis_tauri_utils::RunAsUser "$INSTDIR\${MAINBINARYNAME}.exe" ""
  ${EndIf}
!macroend
