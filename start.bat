@echo off
chcp 65001 > nul
title HỆ THỐNG THÔNG TIN KHÔNG GIAN (GIS) - DEMO HÀ NỘI

echo ===================================================================
echo     HỆ THỐNG THÔNG TIN KHÔNG GIAN (GIS) - THỦ ĐÔ HÀ NỘI
echo     Định Tuyến Đường Đi Ngắn Nhất, POI Quán Ăn, Cây Xăng ^& Dijkstra
echo ===================================================================
echo.
echo [1] Đang khởi chạy ứng dụng GIS...
echo.
echo Luu y: hay bat PostgreSQL va GeoServer (cong 8080) truoc de co du lieu tu CSDL va cac lop WMS.
if not defined PGPASSWORD (
    set /p PGPASSWORD=Nhap mat khau PostgreSQL ^(Enter de bo qua, se dung du lieu cuc bo^): 
)
echo.

where python >nul 2>nul
if %ERRORLEVEL% equ 0 (
    echo [2] Đã tìm thấy Python, đang khởi động Local Web Server trên cổng 8000...
    python server.py
) else (
    echo [2] Không tìm thấy Python, đang mở trực tiếp file index.html trên trình duyệt...
    start "" "index.html"
)

pause
