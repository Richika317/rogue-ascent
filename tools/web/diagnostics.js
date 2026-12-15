import {init,captureMessage} from '@sentry/browser'
import posthog from 'posthog-js/dist/module.slim.no-external'
const {dsn,token,host}=window.MF_SERVICES
const version=window.MF_VERSION
const consent=key=>localStorage.getItem('mf-'+key)==='yes'
if(dsn && consent('errors')){
  init({dsn,defaultIntegrations:false,sendClientReports:false,autoSessionTracking:false,
    beforeSend(e){
      if(!consent('errors')) return null
      return {event_id:e.event_id,timestamp:e.timestamp,platform:'javascript',level:'error',message:'Game script error',release:version}
    }})
  let count=0
  window.addEventListener('error',()=>{if(count++<3 && consent('errors')) captureMessage('Game script error')})
}
if(token && consent('stats')){
  posthog.init(token,{api_host:host,persistence:'memory',autocapture:false,capture_pageview:false,
    capture_pageleave:false,disable_session_recording:true,disable_surveys:true,disable_external_dependency_loading:true,
    disable_remote_config:true,advanced_disable_feature_flags:true,person_profiles:'never',request_batching:false,
    before_send(event){
      if(!consent('stats') || event?.event!=='game_open') return null
      event.properties={distinct_id:event.properties.distinct_id,token,version,$geoip_disable:true,$process_person_profile:false}
      return event
    }})
  posthog.capture('game_open')
}
