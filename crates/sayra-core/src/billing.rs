//! Device billing transport. The merchant credentials stay on the server.
use std::time::Duration;
use serde_json::Value;

pub fn request(token: &str, payload: &Value) -> Result<Value, String> {
    if token.len() != 64 || !token.bytes().all(|b| b.is_ascii_hexdigit()) {
        return Err("Эрхийн дугаар буруу байна.".into());
    }
    let client = reqwest::blocking::Client::builder()
        .redirect(reqwest::redirect::Policy::none())
        .timeout(Duration::from_secs(15))
        .build().map_err(|_| "Холболт үүссэнгүй.")?;
    let response = client.post("https://sor-by-rainy.ssboroostore.workers.dev/api/device")
        .bearer_auth(token)
        .header("Content-Type", "application/json")
        .body(payload.to_string())
        .send().and_then(reqwest::blocking::Response::error_for_status)
        .map_err(|_| "Төлбөрийн сервертэй холбогдож чадсангүй.")?;
    let data=response.bytes().map_err(|_| "Хариу ирсэнгүй.")?;
    serde_json::from_slice(&data).map_err(|_| "Төлбөрийн хариу буруу байна.".into())
}
#[cfg(test)]
mod tests {
    #[test]
    fn invalid_token_never_reaches_network() {
        assert!(super::request("bad", &serde_json::Value::Null).is_err());
    }
}

/// App-specific identifier, never transmit the underlying OS UUID.
pub fn device_token() -> Result<String,String> {
    use sha2::{Digest,Sha256};
    let id=machine_id().ok_or("Компьютерийн дугаар уншигдсангүй.")?;
    let id=id.trim().replace('-', "").to_ascii_lowercase();
    if id.len()!=32 || !id.bytes().all(|b|b.is_ascii_hexdigit()) || id=="0".repeat(32) {
        return Err("Компьютерийн дугаар буруу.".into());
    }
    let input=format!("studio.rainy.sor/v1/{}/{id}", std::env::consts::OS);
    Ok(Sha256::digest(input.as_bytes()).iter().map(|b|format!("{b:02x}")).collect::<String>())
}

#[cfg(target_os="linux")]
fn machine_id()->Option<String>{
    std::fs::read_to_string("/etc/machine-id").ok()
}

#[cfg(target_os="windows")]
fn machine_id()->Option<String>{
    use std::os::windows::process::CommandExt;
    let out=std::process::Command::new(std::path::PathBuf::from(std::env::var_os("SystemRoot")?).join("System32/reg.exe"))
        .args(["query",r"HKLM\SOFTWARE\Microsoft\Cryptography","/v","MachineGuid","/reg:64"])
        .creation_flags(0x08000000).output().ok()?;
    String::from_utf8_lossy(&out.stdout).lines().find(|l|l.contains("MachineGuid"))?
        .split_whitespace().last().map(String::from)
}

#[cfg(target_os="macos")]
fn machine_id()->Option<String>{
    let out=std::process::Command::new("/usr/sbin/ioreg")
        .args(["-rd1","-c","IOPlatformExpertDevice"]).output().ok()?;
    String::from_utf8_lossy(&out.stdout).lines().find(|l|l.contains("\"IOPlatformUUID\""))?
        .split_once('=') .map(|(_,v)|v.trim().trim_matches('"').to_string())
}
