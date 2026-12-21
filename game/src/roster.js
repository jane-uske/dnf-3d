export const enemies=[
 // name, form, height factor, hit points, movement, radius, weapon reach, fighting style, element
 ['哥布林劫匪','gob',.788,1,2.6,.36,1.69,'slash',0xfba349],
 ['投石哥布林','gob',.764,.87,2.33,.35,8.96,'stone',0xffd589],
 ['裂蹄斧手','ox',1.166,2.29,2.173,.61,2.49,'smash',0xff7b31],
 ['荆网蛛','spider',.971,1.193,3.22,.49,1.87,'bite',0x92df2e],
 ['逐月狼','wolf',.96,1.52,3.37,.482,2.31,'rush',0x9eb5f3],
 ['暴风司祭','warlock',.994,1.375,2.58,.421,10,'bolt',0x38caff],
 ['生锈的宿卫','knight',1.065,2.01,2.59,.511,2.383,'cleave',0xffb440],
 ['雪岭冰巫','frost',1.03,1.54,2.27,.425,10,'frost',0x88eaff],
 ['火山裂蹄','ox',1.249,2.44,2.32,.614,2.71,'burn',0xff5417],
 ['暮钟侍僧','warlock',1.017,1.644,2.563,.456,10,'hex',0xec7aff],
 ['断翼灵卫','knight',1.143,2.21,2.778,.53,2.686,'cleave',0xffd267],
 ['斩枝者 · 杜铎','ox',1.54,8.8,2.847,.81,3.193,'lumber',0xff9d32],
 ['毒后 · 兰绸','spider',1.77,10.55,3.22,.91,3.04,'queen',0xc780ff],
 ['引雷官 · 阿革','warlock',1.432,11.9,3,.631,9.74,'storm',0x4de4ff],
 ['执灯人 · 芙洛','frost',1.418,12.7,3.23,.59,10.61,'shiver',0x9dffff],
 ['铁脊 · 莫戈','ox',1.744,14.33,3.14,.92,3.689,'magma',0xff5025],
 ['暮钟骑士 · 岑','knight',1.596,17.22,3.27,.726,3.325,'midnight',0xc667ff],
 ['天秤 · 岁末','knight',1.711,21.6,3.347,.841,3.572,'dawn',0xfacc6b],
 ['观潮官 · 弥澜','admiral',1.601,24.68,3.497,.694,3.811,'equinox',0x4bf4e4],
 ['镇舱蟹','hermit',1.164,2.32,2.773,.701,2.635,'pincer',0xff7b3b],
 ['风哨翼卫','osprey',1.127,1.77,3.584,.466,6.543,'swoop',0x97faff]
].map(([name,form,scale,hp,move,radius,range,style,col],id)=>({name,form,scale,hp,move,radius,range,style,col,id,boss:id>=11&&id<=18,far:range>7}))
