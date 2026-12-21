// Start GPU work early. In particular, don't make the first step out of the inn
// request all the outdoor pipelines at once. No synthetic meshes are rendered.
import {T} from './math.js'
import {art,env} from './paint.js'
export function prepareFirstView(client){
 const {view,world}=client,{renderer,camera,scene}=view
 const pending=[env.atlas.value,...['emberhall','blade','gazes','listening','heirloom','couture','heraldry','oakhall','oathwood','cabinet'].map(k=>art[k])].filter(Boolean)
 const upload=count=>{
  for(let i=0;i<count&&pending.length;i++)renderer.initTexture(pending.shift())
 }
 const probes=new T.Group(),geo=new T.BufferGeometry()
 for(const material of [world.mats.sprig,world.mats.solid,world.mats.earth]){
  probes.add(new T.Mesh(geo,material))
  if(material!==world.mats.earth)probes.add(new T.InstancedMesh(geo,material,1))
 }
 // The shadow pass has a linear target and uses the parent scene's light count.
 // Compile both vegetation variants for individual and instanced plants.
 if(renderer.shadowMap.enabled){
  const shadows=new T.Scene()
  const tiny=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
  const old=renderer.getRenderTarget()
  shadows.add(new T.Mesh(geo,world.dep.solid),new T.Mesh(geo,world.dep.sprig),
   new T.InstancedMesh(geo,world.dep.sprig,1),new T.Mesh(geo,client.team.rig.depth))
  renderer.setRenderTarget(tiny)
  try{renderer.compile(shadows,camera,scene);view.prepareShafts(renderer)}
  finally{renderer.setRenderTarget(old);tiny.dispose()}
 }
 renderer.compile(scene,camera)
 renderer.compile(probes,camera,scene)
 geo.dispose()
 return upload
}
