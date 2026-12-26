from human import *
def both(name,v):return {f'{s}':v for s in(name.replace('*','l-',1),name.replace('*','r-',1))}
HEIGHT=.545
def wang(mood=True):
    W=male(56,.52,.66,HEIGHT)
    F={'head/head-square':.38,'head/head-fat-incr':.22,'head/head-age-incr':.35,'forehead/forehead-temple-incr':.25,'forehead/forehead-scale-vert-incr':.25,'chin/chin-width-incr':.45,'chin/chin-height-incr':.15,'chin/chin-bones-incr':.40,'chin/chin-jaw-drop-incr':.20,
       'neck/neck-scale-horiz-incr':.25,'neck/neck-double-incr':.25,'nose/nose-width3-incr':.35,'nose/nose-width2-incr':.20,'nose/nose-scale-vert-incr':.30,'nose/nose-volume-incr':.25,'nose/nose-hump-incr':.25,'nose/nose-point-down':.15,'nose/nose-greek-incr':.18,
       'mouth/mouth-laugh-lines-in':.70,'mouth/mouth-scale-horiz-incr':.25,'mouth/mouth-upperlip-height-decr':.30,'mouth/mouth-lowerlip-height-decr':.12,'mouth/mouth-angles-up':.12,'stomach/stomach-tone-decr':.35,'stomach/stomach-pregnant-incr':.12}
    for n,v in {'cheek/*cheek-bones-incr':.55,'cheek/*cheek-volume-decr':.15,'cheek/*cheek-inner-decr':.20,'eyes/*eye-bag-incr':.65,'eyes/*eye-scale-incr':.30,'eyes/*eye-height2-incr':.45,'eyes/*eye-height1-incr':.25,'eyes/*eye-height3-incr':.25,'eyes/*eye-corner2-down':.30,'eyes/*eye-eyefold-convex':.35,'eyes/*eye-push1-in':.25,'ears/*ear-scale-incr':.30,'ears/*ear-wing-incr':.35,'ears/*ear-lobe-incr':.4}.items():F|=both(n,v)
    # He is not unfriendly, only tired. Off while the photograph is matched: that one was marked on the bare face.
    if mood:F|={'expression/units/asian/'+k:v for k,v in {'mouth-corner-puller':.34,'eye-left-opened-up':.42,'eye-right-opened-up':.42,'eyebrows-left-inner-up':.22,'eyebrows-right-inner-up':.22}.items()}
    for k in F:assert k in T,k
    return W|F
