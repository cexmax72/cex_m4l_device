# cex_externals - Max externals in C written for the cex_ devices (only when gen~ is not enough).
# Build (Windows, Visual Studio 2022 Build Tools):
#   cmake -S . -B <build folder> -G "Visual Studio 17 2022" -A x64 -DMAX_SDK_BASE=<max-sdk-base>
#   cmake --build <build folder> --config Release
# The .mxe64 files go to externals/ (out of git).
cmake_minimum_required(VERSION 3.19)
project(cex_externals)

if (NOT DEFINED MAX_SDK_BASE)
	set(MAX_SDK_BASE "D:/Musica Elettronica/Strumenti/vb.mi-dev/source/max-sdk-base")
endif ()
set(C74_LIBRARY_OUTPUT_DIRECTORY "${CMAKE_CURRENT_SOURCE_DIR}/externals")

file(GLOB PROJECT_DIRS LIST_DIRECTORIES true ${CMAKE_CURRENT_SOURCE_DIR}/source/projects/*)
foreach (dir ${PROJECT_DIRS})
	if (EXISTS "${dir}/CMakeLists.txt")
		add_subdirectory(${dir})
	endif ()
endforeach ()
