import { gsap } from 'gsap'
import { Point } from 'pixi.js'
import { Howl } from 'howler'
import i18next from 'i18next'

const labels = i18next.createInstance()
labels.init({lng: navigator.language, fallbackLng:'ja', initAsync:false, resources:{
  ja:{translation:{ready:'演出を確認しました'}},
  en:{translation:{ready:'Effects preview complete'}}
}})
let sound
window.previewEffects = async (button,volume,audio) => {
  const stage = button.parentElement
  const status = stage.querySelector('output')
  status.textContent = labels.t('ready')
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (let i=0;i<12;i++) {
      const angle = Math.PI*i/6
      const target = new Point(Math.cos(angle)*62, Math.sin(angle)*34)
      const spark = document.createElement('span')
      spark.textContent='✦'
      spark.setAttribute('aria-hidden','true')
      spark.style.cssText='position:absolute;left:50%;top:40%;pointer-events:none;color:#ffdc82'
      stage.append(spark)
      gsap.to(spark,{x:target.x,y:target.y,opacity:0,duration:0.7,onComplete:()=>spark.remove()})
    }
  }
  if (volume>0) {
    try {
      const bytes = new Uint8Array(await audio())
      if (!stage.isConnected) return
      sound?.unload()
      sound = new Howl({src:['data:audio/mp3;base64,'+btoa(String.fromCharCode(...bytes))],volume:Math.min(1,volume)*0.35})
      sound.play()
    } catch { status.textContent='効果音を読み込めませんでした' }
  }
}
