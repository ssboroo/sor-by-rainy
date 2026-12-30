
use serde_json::{Value, json};
use std::sync::atomic::{AtomicU64,Ordering};
use std::time::{SystemTime,UNIX_EPOCH};

static UNTIL: AtomicU64 = AtomicU64::new(0);

pub fn allowed() -> bool {
    let now = SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default().as_secs();
    UNTIL.load(Ordering::Acquire) > now
}

#[tauri::command(async)]
pub fn sor_payment(months: Option<u8>, order: Option<String>) -> Result<Value,String> {
    if months.is_some_and(|m| !matches!(m,1|6|12)) || (order.is_some() && months.is_some()) {
        return Err("Багцаа шалгана уу.".into());
    }
    let key=sayra_core::billing::device_token()?;
    let mut body=if let Some(m)=months { json!({"months":m}) } else if let Some(id)=order {
        json!({"order":id})
    } else { json!({}) };
    body["platform"]=json!(std::env::consts::OS);
    let data=sayra_core::billing::request(&key,&body)?;
    if months.is_none() {
        let now = SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default().as_secs();
        let expires = if data["enabled"]==true && data["active"]==true {data["expires"].as_u64().unwrap_or_default().min(now+1200)}
            else {0};
        UNTIL.store(expires,Ordering::Release);
    }
    Ok(data)
}
