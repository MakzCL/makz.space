import sys
from PIL import Image
d='/tmp/claude-0/s/477577258929/scratchpad/trailer/mascot/wip/'
im=[Image.open(d+n+'.png').convert('RGB') for n in sys.argv[2:]]
o=Image.new('RGB',(sum(i.width for i in im),im[0].height));x=0
for i in im:o.paste(i,(x,0));x+=i.width
o.save(d+sys.argv[1]+'.png')
