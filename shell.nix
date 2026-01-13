# shell.nix
# Before running this file, install direnv: $ sudo apt install direnv
# Then run: $ direnv allow
# This will create a .envrc file in the root directory of the project.
# Then install direnv extension for your IDE.

{ pkgs ? import <nixpkgs> {} }:

pkgs.mkShell {
  packages = [
    pkgs.python311
    
    # --- System Dependencies ---
    pkgs.cairo
    pkgs.pango
    pkgs.gdk-pixbuf
    pkgs.glib
    pkgs.gobject-introspection
    pkgs.fontconfig 
    pkgs.pkg-config
    pkgs.libffi
    pkgs.openssl
    pkgs.postgresql
    pkgs.zlib
    pkgs.stdenv.cc.cc.lib

    # --- Dev Tools ---
    pkgs.gh
    pkgs.sqlite
  ];

  shellHook = ''
    # 1. Dynamically build the Library Path
    export LD_LIBRARY_PATH="${pkgs.lib.makeLibraryPath [
      pkgs.stdenv.cc.cc.lib
      pkgs.zlib
      pkgs.glib
      pkgs.cairo
      pkgs.pango
      pkgs.gdk-pixbuf
      pkgs.fontconfig
      pkgs.openssl
      pkgs.libffi
    ]}:$LD_LIBRARY_PATH"

    # 2. Fix pkg-config for VS Code terminal
    export PKG_CONFIG_PATH="${pkgs.glib.dev}/lib/pkgconfig:${pkgs.cairo.dev}/lib/pkgconfig:${pkgs.pango.dev}/lib/pkgconfig:${pkgs.zlib.dev}/lib/pkgconfig"
    export FONTCONFIG_FILE="${pkgs.fontconfig.out}/etc/fonts/fonts.conf"

    # 3. Virtual Env Setup
    if [ ! -d ".venv" ]; then
      echo "Creating new virtual environment..."
      python -m venv --system-site-packages .venv 
    fi
    
    source .venv/bin/activate
    
    # 4. Automate requirements install
    if [ -f requirements-frozen.txt ]; then
        echo "📦 Syncing dependencies from frozen list..."
        pip install -r requirements-frozen.txt
    elif [ -f requirements.txt ]; then
        pip install -r requirements.txt
    fi

    # 5. Dashboard & Safety Tools
    alias freeze="pip freeze > requirements-frozen.txt && echo '✅ requirements-frozen.txt updated.'"
    {
      echo "-------------------------------------------------------"
      echo "✅ Nix + venv + direnv: Active"
      echo "🐍 Python: $(python --version)"
      echo "❄️  Frozen: $(stat -c %y requirements-frozen.txt 2>/dev/null || echo 'Not found')"
      echo "💡 Tip: Type 'freeze' to save your pip changes."
      echo "-------------------------------------------------------"
    } >&2;
  '';
}