cmake_minimum_required(VERSION 3.19)


# cex.elmnts~: vb.mi.elmnts~ with a table of modes (sources: this folder + elements and stmlib of vb.mi-dev)
include(${MAX_SDK_BASE}/script/max-pretarget.cmake)

# paths to our sources
if (NOT DEFINED MUTABLE64_PATH)
	set(MUTABLE64_PATH "D:/Musica Elettronica/Strumenti/vb.mi-dev/source/mutableSources64")
endif ()
set(MUTABLE_PATH ${MUTABLE64_PATH})
set(STMLIB_PATH ${MUTABLE_PATH}/stmlib)
set(MI_PATH ${MUTABLE_PATH}/elements)

if(MSVC)
add_definitions(-D_USE_MATH_DEFINES) # defines M_PI with MSVC
endif()

set(STMLIB_SOURCES 
	${STMLIB_PATH}/stmlib.h
	${STMLIB_PATH}/utils/random.cc
	${STMLIB_PATH}/utils/random.h
	${STMLIB_PATH}/dsp/atan.cc
	${STMLIB_PATH}/dsp/atan.h
	${STMLIB_PATH}/dsp/units.cc
	${STMLIB_PATH}/dsp/units.h

)

set(MI_SOURCES
	${MI_PATH}/dsp/dsp.h
	${MI_PATH}/dsp/exciter.cc
	${MI_PATH}/dsp/exciter.h
	${MI_PATH}/dsp/fx/diffuser.h
	${MI_PATH}/dsp/fx/fx_engine.h
	${MI_PATH}/dsp/fx/reverb.h
	${MI_PATH}/dsp/multistage_envelope.cc
	${MI_PATH}/dsp/multistage_envelope.h
	${MI_PATH}/dsp/ominous_voice.cc
	${MI_PATH}/dsp/ominous_voice.h
	${MI_PATH}/dsp/part.cc
	${MI_PATH}/dsp/part.h
	${MI_PATH}/dsp/patch.h
	${CMAKE_CURRENT_SOURCE_DIR}/elements/dsp/resonator.cc
	${CMAKE_CURRENT_SOURCE_DIR}/elements/dsp/resonator.h
	${MI_PATH}/dsp/string.cc
	${MI_PATH}/dsp/string.h
	${MI_PATH}/dsp/tube.cc
	${MI_PATH}/dsp/tube.h
	${MI_PATH}/dsp/voice.cc
	${MI_PATH}/dsp/voice.h
	${MI_PATH}/resources.cc
	${MI_PATH}/resources.h

)

set(BUILD_SOURCES 
	${PROJECT_NAME}.cpp
	read_inputs.cpp
    read_inputs.hpp
)


# this folder first: its elements/dsp/resonator.h replaces the one of mutableSources64
include_directories( 
	"${CMAKE_CURRENT_SOURCE_DIR}"
	"${CMAKE_CURRENT_SOURCE_DIR}/../.."
	"${C74_INCLUDES}"
    ${MUTABLE_PATH}
)



add_library( 
	${PROJECT_NAME} 
	MODULE
	${STMLIB_SOURCES}
	${MI_SOURCES}
	${BUILD_SOURCES}
)

# add preprocessor macro TEST to avoid asm functions
target_compile_definitions(${PROJECT_NAME} PUBLIC TEST)


# create groups in our project

if(APPLE)
target_link_libraries(${PROJECT_NAME} PUBLIC "-framework Accelerate")
endif()

include(${MAX_SDK_BASE}/script/max-posttarget.cmake)
