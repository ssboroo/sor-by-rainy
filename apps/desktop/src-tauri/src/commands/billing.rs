use super::AppStateArg;
use serde_json::{Value, json};
use std::sync::atomic::{AtomicU64,Ordering};
use std::time::{SystemTime,UNIX_EPOCH};

static UNTIL: AtomicU64 = AtomicU64::new(0);

pub fn allowed() -> bool {
    let now = SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default().as_secs();
    UNTIL.load(Ordering::Acquire) > now
}

#[tauri::command(async)]
pub fn sor_payment(state: AppStateArg<'_>, seed: String, months: Option<u8>, order: Option<String>) -> Result<Value,String> {
    if months.is_some_and(|m| !matches!(m,1|6|12)) || (order.is_some() && months.is_some()) {
        return Err("Багцаа шалгана уу.".into());
    }
    let file = state.paths.data.join("sor-device.key");
    if !file.exists() {
        if seed.len()!=64 || !seed.bytes().all(|b| b.is_ascii_hexdigit()) {
            return Err("Төхөөрөмжийн код буруу.".into());
        }
        let mut options = std::fs::OpenOptions::new();
        options.create_new(true).write(true);
        #[cfg(unix)]
        {
            use std::os::unix::fs::OpenOptionsExt;
            options.mode(0o600);
        }
        if let Ok(mut handle)=options.open(&file) {
            use std::io::Write;
            handle.write_all(seed.as_bytes()).map_err(|_| "Код хадгалж чадсангүй.")?;
        }
    }
    let key=std::fs::read_to_string(file).map_err(|_| "Код уншиж чадсангүй.")?;
    let body=if let Some(m)=months { json!({"months":m}) } else if let Some(id)=order {
        json!({"order":id})
    } else { json!({}) };
    let data=sayra_core::billing::request(&key,&body)?;
    if months.is_none() {
        let now = SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default().as_secs();
        let expires = if data["enabled"]==false { now+86400 }
            else if data["active"]==true {data["expires"].as_u64().unwrap_or_default().min(now+86400)}
            else {0};
        UNTIL.store(expires,Ordering::Release);
    }
    Ok(data)
}
