cmake_minimum_required(VERSION 3.19)


# cex.clds~: vb.mi.clds~ with reverse grains and the windows of Parasites (sources: this folder + clouds and stmlib of vb.mi-dev)
include(${MAX_SDK_BASE}/script/max-pretarget.cmake)

# paths to our sources
if (NOT DEFINED MUTABLE_PATH)
	set(MUTABLE_PATH "D:/Musica Elettronica/Strumenti/vb.mi-dev/source/mutableSources32")
endif ()
set(STMLIB_PATH ${MUTABLE_PATH}/stmlib)
set(MI_PATH ${MUTABLE_PATH}/clouds)
# set(LIB_PATH "${CMAKE_CURRENT_SOURCE_DIR}/../../libs")

set(STMLIB_SOURCES 
	${STMLIB_PATH}/stmlib.h
	${STMLIB_PATH}/utils/random.cc
	${STMLIB_PATH}/utils/random.h
	${STMLIB_PATH}/utils/dsp.h
	${STMLIB_PATH}/dsp/atan.cc
	${STMLIB_PATH}/dsp/atan.h
	${STMLIB_PATH}/dsp/units.cc
	${STMLIB_PATH}/dsp/units.h
	${STMLIB_PATH}/dsp/dsp.h
	${STMLIB_PATH}/fft/shy_fft.h
)

set(MI_SOURCES
	${MI_PATH}/dsp/audio_buffer.h
	${MI_PATH}/dsp/correlator.cc
	${MI_PATH}/dsp/correlator.h
	${MI_PATH}/dsp/frame.h
	${MI_PATH}/dsp/fx/diffuser.h
	${MI_PATH}/dsp/fx/fx_engine.h
	${MI_PATH}/dsp/fx/pitch_shifter.h
	${MI_PATH}/dsp/fx/reverb.h
	${CMAKE_CURRENT_SOURCE_DIR}/clouds/dsp/grain.h
	${MI_PATH}/dsp/granular_processor.cc
	${MI_PATH}/dsp/granular_processor.h
	${CMAKE_CURRENT_SOURCE_DIR}/clouds/dsp/granular_sample_player.h
	${CMAKE_CURRENT_SOURCE_DIR}/clouds/dsp/looping_sample_player.h
	${MI_PATH}/dsp/mu_law.cc
	${MI_PATH}/dsp/mu_law.h
	${CMAKE_CURRENT_SOURCE_DIR}/clouds/dsp/parameters.h

	${MI_PATH}/dsp/pvoc/frame_transformation.cc
	${MI_PATH}/dsp/pvoc/frame_transformation.h
	${MI_PATH}/dsp/pvoc/phase_vocoder.cc
	${MI_PATH}/dsp/pvoc/phase_vocoder.h
	${MI_PATH}/dsp/pvoc/stft.cc
	${MI_PATH}/dsp/pvoc/stft.h

	${MI_PATH}/dsp/sample_rate_converter.h
	${MI_PATH}/dsp/window.h
	${MI_PATH}/dsp/wsola_sample_player.h

	${MI_PATH}/resources.cc
	${MI_PATH}/resources.h
)

set(BUILD_SOURCES 
	${PROJECT_NAME}.cpp
)


# this folder first: its clouds/dsp/grain.h, granular_sample_player.h, looping_sample_player.h and parameters.h replace those of mutableSources32
include_directories( 
	"${CMAKE_CURRENT_SOURCE_DIR}"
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
