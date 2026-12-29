Unicode true
RequestExecutionLevel user
Name "Sor by Rainy"
OutFile "Sor-by-Rainy-0.5.0-Windows-x64-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\Sor by Rainy"
Icon "icon.ico"
UninstallIcon "icon.ico"
SetCompressor /SOLID lzma
VIProductVersion "0.5.0.0"
VIAddVersionKey "ProductName" "Sor by Rainy"
VIAddVersionKey "CompanyName" "Rainy"
VIAddVersionKey "FileDescription" "Sor by Rainy Setup"
VIAddVersionKey "FileVersion" "0.5.0"
VIAddVersionKey "LegalCopyright" "Rainy, Sayra contributors. GPL-3.0-or-later"
!include "MUI2.nsh"
!define MUI_ABORTWARNING
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "LICENSE"
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\Sor.exe"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
!define ARP "Software\Microsoft\Windows\CurrentVersion\Uninstall\RainySor"
Section
 SetOutPath "$INSTDIR"
 File "Sor.exe"
 File "NOTICE"
 File "LICENSE"
 File "THIRD_PARTY_NOTICES.md"
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 CreateShortcut "$SMPROGRAMS\Sor by Rainy.lnk" "$INSTDIR\Sor.exe"
 CreateShortcut "$DESKTOP\Sor by Rainy.lnk" "$INSTDIR\Sor.exe"
 WriteRegStr HKCU "${ARP}" "DisplayName" "Sor by Rainy"
 WriteRegStr HKCU "${ARP}" "DisplayVersion" "0.5.0"
 WriteRegStr HKCU "${ARP}" "DisplayIcon" "$INSTDIR\Sor.exe"
 WriteRegStr HKCU "${ARP}" "Publisher" "Rainy"
 WriteRegStr HKCU "${ARP}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
SectionEnd
Section "Uninstall"
 Delete "$SMPROGRAMS\Sor by Rainy.lnk"
 Delete "$DESKTOP\Sor by Rainy.lnk"
 Delete "$INSTDIR\Sor.exe"
 Delete "$INSTDIR\NOTICE"
 Delete "$INSTDIR\LICENSE"
 Delete "$INSTDIR\THIRD_PARTY_NOTICES.md"
 Delete "$INSTDIR\Uninstall.exe"
 RMDir "$INSTDIR"
 DeleteRegKey HKCU "${ARP}"
SectionEnd
