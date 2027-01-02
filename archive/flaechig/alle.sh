# bash alle.sh "ritter:0 ritter:3a ..." HÖHE SPP GITTER ZIEL  – je 4 gleichzeitig
P=/tmp/claude-0/s/455228709805/scratchpad; Z=$5; mkdir -p $Z; export P Z H=$2 S=$3 G=$4
printf '%s\n' $1 | xargs -P${N:-4} -I{} bash -c 'IFS=: read f t <<< "{}"; n=${t:0:1}; z=${t:1}; STUFE=$n ZWEIG=${z:-a} PYTHONDONTWRITEBYTECODE=1 $P/v/bin/python /home/user/StrategieApp2/archive/flaechig/$f.py $Z/${f}_$t.png $H $S $G 2>&1 | grep -vE "Deprec|use_nodes|Fra:|Saved|^$|^Time" | tail -4 | sed "s/^/$f $t: /"'
