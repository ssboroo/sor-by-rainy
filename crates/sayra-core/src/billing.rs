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
    let response = client.post("https://sor-by-rainy.boroo-boldkh-6447.chatgpt.site/api/device")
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
