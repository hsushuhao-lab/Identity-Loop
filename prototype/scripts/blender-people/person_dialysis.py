# Cheng Chiu-hsia, who takes in whoever comes for dialysis at night: the nurses' tunic in plum, its collar white, no cap.
exec(open(HERE+'person_lin.py').read())
for o in [m for m in sew.made if m[0].name.startswith('cap')]:sew.made.remove(o);bpy.data.objects.remove(o[0])
COLOUR=dict(cloth=(.350,.290,.365),shirt=(.35,.29,.36),tie=(.35,.29,.36),trouser=(.360,.305,.375));HAIR=((.044,.038,.038),.06,.18)
