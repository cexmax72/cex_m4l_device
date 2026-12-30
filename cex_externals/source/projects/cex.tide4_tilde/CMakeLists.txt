cmake_minimum_required(VERSION 3.19)
# cex.tide4~: vb.mi.tds.osc~ with four phase-shifted outputs (sources: this folder + stmlib and tides2 of vb.mi-dev)
include(${MAX_SDK_BASE}/script/max-pretarget.cmake)

if (NOT DEFINED MUTABLE_PATH)
	set(MUTABLE_PATH "D:/Musica Elettronica/Strumenti/vb.mi-dev/source/mutableSources32")
endif ()
# this folder first: its tides2/poly_slope_generator.h replaces the one of mutableSources32
include_directories("${CMAKE_CURRENT_SOURCE_DIR}" "${C74_INCLUDES}" "${MUTABLE_PATH}")

add_library(${PROJECT_NAME} MODULE
	${PROJECT_NAME}.cpp
	tides2/resources.cc
	tides2/poly_slope_generator.cc
)
target_compile_definitions(${PROJECT_NAME} PUBLIC TEST)

include(${MAX_SDK_BASE}/script/max-posttarget.cmake)
