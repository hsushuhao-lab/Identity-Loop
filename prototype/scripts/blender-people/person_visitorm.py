# Somebody who waits, a man: a jacket over a T-shirt, a mask. The game dyes the jacket.
exec(open(HERE+'person_work.py').read())
COLOUR=dict(cloth=(.60,.60,.58),shirt=(.2,.2,.2),tie=(.2,.2,.2),trouser=(.300,.305,.320));PATCHES={'white':((.84,.86,.85),.8,0)}
for o in [m for m in sew.made if m[0].name.startswith(('pen','badge'))]:sew.made.remove(o);bpy.data.objects.remove(o[0])
exec(open(HERE+'person_mask.py').read())
HAIR=((.075,.070,.068),.22,.40)
