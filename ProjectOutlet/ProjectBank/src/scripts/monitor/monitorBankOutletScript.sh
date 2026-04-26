#!/bin/bash

monitor_file_name="../../../../dest/ProjectBank/src/monitorLogs/monitor.txt"

tac "$monitor_file_name" | awk '!flag; /GMT/{flag = 1};' | tac