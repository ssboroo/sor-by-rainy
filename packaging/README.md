# Sor by Rainy 0.5.0

Rust болон Tauri 2 ашиглана. Интерфейсийн туршилтын web сервер нь бодит таних хөдөлгүүргүй. Суулгагчид үндсэн програмыг багцална.

## Суулгах

- Windows 10/11 x64 дээр Microsoft Edge WebView2 Runtime суусан байх шаардлагатай. EXE нь тухайн хэрэглэгчид, MSI нь бүх хэрэглэгчид суулгана. Аль нэгийг сонгоно.
- Linux x86_64 дээр WebKitGTK 4.1, GTK 3, ALSA, libxdo3, Ayatana AppIndicator хэрэгтэй. X11 эсвэл Wayland орчны товч болон бичих эрхийг зөвшөөрнө.
- macOS 13 болон түүнээс хойших хувилбарт микрофон болон Accessibility эрх шаардлагатай.
- Анх нээхэд Монгол хэлийг сонгон загвар татна. Товчны хослолыг тохируулж, дарж яриад тавина. Програм дотор Яриа бичих хэсгийг сонгоно. Өөр програмд бичих бол тухайн талбарт курсороо байрлуулна.
- Асуудал гарвал business@rainy.studio, Telegram @boroobro, 90220101.

## Бүтээх

Node болон Rust хувилбарыг .nvmrc, rust-toolchain.toml файлуудаас харна уу. Эх хувилбарын заавар README.upstream.md файлд бий. Үндсэн дараалал нь pnpm install --frozen-lockfile, pnpm test, pnpm --filter @apps/desktop build:web, pnpm notices, pnpm build --config src-tauri/tauri.installers.conf.json. Мэдэгдэл үүсгэхэд cargo-about 0.9.3 хэрэглэнэ. GitHub Actions-ийн installers.yml нь гурван системийн багцыг тусад нь бүтээх тохиргоотой. Түлхүүр, автомат нийтлэл ашиглахгүй.

Linux-ээс Windows руу хөрвүүлэх үед MinGW-w64, rustup target add x86_64-pc-windows-gnu шаардлагатай. Вэб интерфейсийг бүтээсний дараа дараах командуудыг ашиглаж болно.

```sh
export CARGO_PROFILE_RELEASE_LTO=false CARGO_PROFILE_RELEASE_CODEGEN_UNITS=16
cargo build --release --locked -p sayra --features tauri/custom-protocol --target x86_64-pc-windows-gnu --config 'profile.release.package.windows.opt-level=0'
cp target/x86_64-pc-windows-gnu/release/sayra.exe packaging/Sor.exe
cp apps/desktop/src-tauri/icons/icon.ico LICENSE NOTICE THIRD_PARTY_NOTICES.md packaging/
cd packaging
makensis Sor.nsi
wixl -a x64 -o Sor-by-Rainy-0.5.0-Windows-x64.msi Sor.wxs
```

Хэрэглэгчдэд түгээхдээ GPL лиценз, өөрчлөлтийн мэдэгдэл, тохирох эх код, хамаарлын лицензүүдийг хамт өгнө.
