PACKAGE="$1";
ENVISOPACKAGE="${PACKAGE}"

ng build $ENVISOPACKAGE && cd dist && cd $ENVISOPACKAGE && npm pack
