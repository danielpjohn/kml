@echo off
setlocal ENABLEEXTENSIONS
title Secure Folder Locker

:: Define your password here (no spaces/special chars recommended)
set "correct=vbsai@nltecsolutions"

:: Use PowerShell to ask for password silently
set "input="
for /f "delims=" %%p in ('powershell -Command "$p = Read-Host -AsSecureString 'Enter password'; $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($p); $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr); $plain.Trim()"') do set "input=%%p"

:: Check if password was entered
if "%input%"=="" (
    echo No password entered or PowerShell failed.
    pause
    exit /b
)

:: Compare with the correct password
if "%input%"=="%correct%" (
    if exist "Control Panel.{21EC2020-3AEA-1069-A2DD-08002B30309D}" (
        attrib -h -s "Control Panel.{21EC2020-3AEA-1069-A2DD-08002B30309D}"
        ren "Control Panel.{21EC2020-3AEA-1069-A2DD-08002B30309D}" Private
        echo Folder unlocked successfully.
    ) else (
        if exist Private (
            ren Private "Control Panel.{21EC2020-3AEA-1069-A2DD-08002B30309D}"
            attrib +h +s "Control Panel.{21EC2020-3AEA-1069-A2DD-08002B30309D}"
            echo Folder locked successfully.
        ) else (
            mkdir Private
            echo Folder created. Add your files to "Private".
        )
    )
) else (
    echo Incorrect password.
)

pause
exit