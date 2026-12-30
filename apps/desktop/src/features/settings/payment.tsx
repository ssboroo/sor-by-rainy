import { useEffect, useRef, useState } from "react";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";

type State = {
  enabled: boolean; active?: boolean; paid?: boolean; blocked?: boolean; reference?: string;
  started?: number; expires?: number; prices?: Record<number, number>; image?: string; order?: string; amount?: number;
};
const ask = (months?: number, order?: string) => invoke<State>("sor_payment", {
  months: months ?? null, order: order ?? null,
});
const money=(n:number)=>n.toLocaleString("en-US")+" ₮";

export function Payment(){
  const modal=useRef<HTMLDialogElement>(null);
  const [info,setInfo]=useState<State>();
  const [invoice,setInvoice]=useState<State>();
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [open,setOpen]=useState(false);
  const show=()=>{modal.current?.showModal();setOpen(true)};
  const sync=async (order?:string)=>{
    try{
      const result=await ask(undefined,order);
      setInfo(result);
      if(result.enabled && !result.active && !modal.current?.open)show();
      if(order && result.paid){
        setInvoice(undefined);
        setMessage(result.active?"Төлбөр баталгаажлаа. Эрх идэвхжлээ.":"Төлбөр орсон. Эрхийн төлөв шалгана уу.");
      } else setMessage("");
    }catch{setMessage("Холболтоо шалгаад дахин оролдоорой.")}
  };
  useEffect(()=>{
    if(!isTauri())return;
    void sync();
    const off=listen("sor-payment-required",()=>{show();void sync()});
    const timer=setInterval(()=>void sync(),15*60*1000);
    return ()=>{clearInterval(timer);void off.then(fn=>fn())};
  },[]);
  useEffect(()=>{
    const id=invoice?.order;
    if(!open||!id)return;
    let stopped=false;
    let timer=0;
    const tick=async()=>{await sync(id);if(!stopped)timer=window.setTimeout(()=>void tick(),5000)};
    timer=window.setTimeout(()=>void tick(),3500);
    return ()=>{stopped=true;clearTimeout(timer)};
  },[invoice?.order,open]);
  if(!isTauri())return null;
  const create=async(months:number)=>{
    setBusy(true);setMessage("");
    try{
      const r=await ask(months);
      if(!r.order||!r.image?.startsWith("data:image/gif;base64,")||r.amount!==info?.prices?.[months])throw Error();
      setInvoice(r);
    }catch{setMessage("Нэхэмжлэх үүссэнгүй. Дахин оролдоно уу.")}
    finally{setBusy(false)}
  };
  return <>
    <button className="rounded-lg bg-primary px-3 py-1 text-sm text-primary-foreground" onClick={()=>{show();void sync(invoice?.order)}}>QPay · Багц</button>
    <dialog ref={modal} onClose={()=>setOpen(false)} className="m-auto w-96 max-w-full rounded-2xl border bg-card p-6 text-foreground backdrop:bg-black/40">
      <button className="float-right p-1" onClick={()=>modal.current?.close()}>Хаах</button>
      <h2 className="mb-4 text-lg font-bold">Sor by Rainy</h2>
      <p className="text-sm">Эхний 24 цаг үнэгүй. Эрх энэ компьютерт бүртгэгдэнэ. Интернет холболт шаардлагатай.</p>
      {info?.started && <p>Бүртгэсэн · {new Date(info.started*1000).toLocaleString("mn-MN")}</p>}
      {info?.reference && <p className="text-sm">Эрхийн дугаар · {info.reference}</p>}
      {info?.expires && <p>{info.blocked?"Эрх түр зогссон":info.active?"Хүчинтэй хугацаа":"Хугацаа дууссан"} · {new Date(info.expires*1000).toLocaleString("mn-MN")}</p>}
      {info?.enabled===false && <p>QPay төлбөр хараахан нээгдээгүй.</p>}
      {invoice ? <div className="text-center">
        <img src={invoice.image} className="mx-auto my-3 max-h-64" alt="QPay төлбөрийн QR код"/>
        <b>{money(invoice.amount??0)}</b>
        <p>Банкны апп-аар QR кодыг уншуулж, төлбөрөө баталгаажуулна уу. Эрх автоматаар идэвхжинэ.</p>
        <button className="mt-3 underline" onClick={()=>setInvoice(undefined)}>Багц солих</button>
      </div> : info?.enabled&&!info.blocked&&[1,6,12].map(m=><button key={m} disabled={busy||!info.prices?.[m]} className="my-2 flex w-full justify-between rounded-xl border p-3 hover:bg-accent" onClick={()=>void create(m)}><b>{m===12?"1 жил":m+" сар"}</b>{money(info.prices?.[m]??0)}</button>)}
      <p role="status" className="my-3">{busy?"QR код үүсгэж байна…":message}</p>
      <button className="w-full rounded-xl bg-primary p-2 text-primary-foreground" onClick={()=>void sync(invoice?.order)}>Төлөв шалгах</button>
    </dialog>
  </>
}
