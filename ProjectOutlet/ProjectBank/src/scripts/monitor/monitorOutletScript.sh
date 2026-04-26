#!/bin/bash

monitor_file_name="../../../../monitor/stats.txt"

tac "$monitor_file_name" | awk '!flag; /Timestamp/{flag = 1};' | tac