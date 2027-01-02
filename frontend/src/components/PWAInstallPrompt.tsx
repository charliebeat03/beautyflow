import React,{useEffect,useState} from 'react';

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{outcome:'accepted'|'dismissed';platform:string}>;
};

export default function PWAInstallPrompt(){
  const [installEvent,setInstallEvent]=useState<InstallPromptEvent|null>(null);
  const [ios,setIos]=useState(false);
  const [visible,setVisible]=useState(false);
  const [busy,setBusy]=useState(false);

  useEffect(()=>{
    const standalone=window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & {standalone?:boolean}).standalone===true;
    const ua=navigator.userAgent;
    const appleMobile=/iPhone|iPad|iPod/i.test(ua) ||
      (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
    const androidMobile=/Android/i.test(ua) && /Mobile/i.test(ua);
    const mobileDevice=appleMobile || androidMobile;
    const desktopDisplay=window.matchMedia('(display-mode: standalone)').matches;
    let dismissed=false;
    try { dismissed=window.sessionStorage.getItem('beautyflow-install-dismissed')==='1'; } catch {}
    const compactViewport=window.matchMedia('(max-width: 600px)').matches && window.innerWidth<=600;
    if(standalone || desktopDisplay || !mobileDevice || !compactViewport || dismissed) return;
    setIos(appleMobile);
    if(appleMobile) setVisible(true);

    const onPrompt=(event:Event)=>{
      event.preventDefault();
      setInstallEvent(event as InstallPromptEvent);
      setVisible(true);
    };
    const onInstalled=()=>{
      setVisible(false);
      setInstallEvent(null);
    };
    window.addEventListener('beforeinstallprompt',onPrompt);
    window.addEventListener('appinstalled',onInstalled);
    return()=>{
      window.removeEventListener('beforeinstallprompt',onPrompt);
      window.removeEventListener('appinstalled',onInstalled);
    };
  },[]);

  const dismiss=()=>{
    try { window.sessionStorage.setItem('beautyflow-install-dismissed','1'); } catch {}
    setVisible(false);
  };
  const install=async()=>{
    if(!installEvent) return;
    setBusy(true);
    try{
      await installEvent.prompt();
      const choice=await installEvent.userChoice;
      if(choice.outcome==='accepted') setVisible(false);
      setInstallEvent(null);
    }finally{setBusy(false)}
  };

  if(!visible) return null;
  return <aside className="bf-pwa-install" aria-label="Instalar BeautyFlow">
    <div className="bf-pwa-install-copy">
      <strong>Ten BeautyFlow en tu teléfono</strong>
      <span>{ios
        ? 'En Safari, toca Compartir y después “Añadir a pantalla de inicio”.'
        : 'Instala BeautyFlow para abrirlo desde tu pantalla de inicio, como una aplicación.'}</span>
    </div>
    <div className="bf-pwa-install-actions">
      {ios
        ? <span className="bf-pwa-ios-hint" aria-label="Usa el menú Compartir">Compartir ↑</span>
        : <button type="button" onClick={install} disabled={!installEvent||busy}>{busy?'Abriendo…':'Instalar'}</button>}
      <button type="button" className="bf-pwa-dismiss" onClick={dismiss} aria-label="Cerrar aviso">×</button>
    </div>
  </aside>;
}
