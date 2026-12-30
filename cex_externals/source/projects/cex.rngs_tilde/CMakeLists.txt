cmake_minimum_required(VERSION 3.19)


# cex.rngs~: vb.mi.rngs~ with a table of modes (sources: this folder + rings and stmlib of vb.mi-dev)
include(${MAX_SDK_BASE}/script/max-pretarget.cmake)

# paths to our sources
if (NOT DEFINED MUTABLE64_PATH)
	set(MUTABLE64_PATH "D:/Musica Elettronica/Strumenti/vb.mi-dev/source/mutableSources64")
endif ()
set(MUTABLE_PATH ${MUTABLE64_PATH})
set(STMLIB_PATH ${MUTABLE_PATH}/stmlib)
set(MI_PATH ${MUTABLE_PATH}/rings)

if(MSVC)
add_definitions(-D_USE_MATH_DEFINES) # defines M_PI with MSVC
endif()

set(STMLIB_SOURCES 
	${STMLIB_PATH}/stmlib.h
	${STMLIB_PATH}/utils/random.cc
	${STMLIB_PATH}/utils/random.h
	${STMLIB_PATH}/utils/dsp.h
	${STMLIB_PATH}/dsp/atan.cc
	${STMLIB_PATH}/dsp/atan.h
	${STMLIB_PATH}/dsp/units.cc
	${STMLIB_PATH}/dsp/units.h

)

set(MI_SOURCES
	${MI_PATH}/dsp/dsp.h
	${CMAKE_CURRENT_SOURCE_DIR}/rings/dsp/fm_voice.cc
	${MI_PATH}/dsp/fm_voice.h
	${MI_PATH}/dsp/follower.h
	${MI_PATH}/dsp/fx/chorus.h
	${MI_PATH}/dsp/fx/ensemble.h
	${MI_PATH}/dsp/fx/fx_engine.h
	${MI_PATH}/dsp/fx/reverb.h
	${MI_PATH}/dsp/limiter.h
	${MI_PATH}/dsp/note_filter.h
	${MI_PATH}/dsp/onset_detector.h
	${MI_PATH}/dsp/part.cc
	${MI_PATH}/dsp/part.h
	${MI_PATH}/dsp/patch.h
	${MI_PATH}/dsp/performance_state.h
	${MI_PATH}/dsp/plucker.h
	${CMAKE_CURRENT_SOURCE_DIR}/rings/dsp/resonator.cc
	${CMAKE_CURRENT_SOURCE_DIR}/rings/dsp/resonator.h
	${MI_PATH}/dsp/string.cc
	${MI_PATH}/dsp/string.h
	${MI_PATH}/dsp/string_synth_envelope.h
	${MI_PATH}/dsp/string_synth_oscillator.h
	${MI_PATH}/dsp/string_synth_part.cc
	${MI_PATH}/dsp/string_synth_part.h
	${MI_PATH}/dsp/string_synth_voice.h
	${MI_PATH}/dsp/strummer.h
	${MI_PATH}/resources.cc
	${MI_PATH}/resources.h
)


set(BUILD_SOURCES 
	${PROJECT_NAME}.cpp
	read_inputs.cpp
    	read_inputs.h
)


# this folder first: its rings/dsp/resonator.h replaces the one of mutableSources64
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

# add preprocessor macro to avoid asm functions
target_compile_definitions(${PROJECT_NAME} PUBLIC TEST)

# create groups in our project

if(APPLE)
target_link_libraries(${PROJECT_NAME} PUBLIC "-framework Accelerate")
endif()

include(${MAX_SDK_BASE}/script/max-posttarget.cmake)
