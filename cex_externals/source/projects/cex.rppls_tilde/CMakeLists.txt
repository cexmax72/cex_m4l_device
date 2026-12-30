cmake_minimum_required(VERSION 3.19)
# cex.rppls~: vb.mi.rppls~ with faster filters (sources: this folder + the VCV Rack headers of vb.mi-dev)
include(${MAX_SDK_BASE}/script/max-pretarget.cmake)

if (NOT DEFINED VCV_PATH)
	set(VCV_PATH "D:/Musica Elettronica/Strumenti/vb.mi-dev/source/projects/vb.mi.rppls_tilde/vcvrack")
endif ()
include_directories("${CMAKE_CURRENT_SOURCE_DIR}/Ripples" "${C74_INCLUDES}" "${VCV_PATH}/include" "${VCV_PATH}/dep")

add_library(${PROJECT_NAME} MODULE ${PROJECT_NAME}.cpp)
if (MSVC)
	target_compile_definitions(${PROJECT_NAME} PRIVATE _USE_MATH_DEFINES NOMINMAX)
	target_compile_options(${PROJECT_NAME} PRIVATE /std:c++17 /fp:fast /FI${CMAKE_CURRENT_SOURCE_DIR}/msvc_compat.h)
endif ()

include(${MAX_SDK_BASE}/script/max-posttarget.cmake)
