# bash web/build.sh: gói mã trang web vào docs/app.js (three r187, giấy phép MIT)
cd "$(dirname "$0")"; N=/c/Code/Youtube/remotion/node_modules; NODE_PATH="$(cygpath -w $N)" "$N/.bin/esbuild" main.js --bundle --minify --format=esm --target=es2022 --legal-comments=eof --outfile=../docs/app.js
"$N/.bin/esbuild" sao.js --bundle --minify --format=esm --target=es2022 --outfile=../docs/graphify/sao.js
