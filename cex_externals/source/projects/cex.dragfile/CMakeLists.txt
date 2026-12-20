cmake_minimum_required(VERSION 3.19)

include(${MAX_SDK_BASE}/script/max-pretarget.cmake)

include_directories("${C74_INCLUDES}")

add_library(${PROJECT_NAME} MODULE ${PROJECT_NAME}.c)

include(${MAX_SDK_BASE}/script/max-posttarget.cmake)
