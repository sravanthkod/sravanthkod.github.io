#!/usr/bin/env bash
# Build/serve the site locally.
#
# The Gemfile.lock pins Bundler 2.5.x, which needs Ruby >= 3.0. macOS system
# Ruby is 2.6, so prefer Homebrew's Ruby when it is installed.
set -euo pipefail

cd "$(dirname "$0")"

if [ -x /opt/homebrew/opt/ruby@3.3/bin/ruby ]; then
  export PATH="/opt/homebrew/opt/ruby@3.3/bin:$PATH"
elif [ -x /opt/homebrew/opt/ruby/bin/ruby ]; then
  export PATH="/opt/homebrew/opt/ruby/bin:$PATH"
fi

# bundle config set --local path 'vendor/bundle'
# bundle install

# bundle exec jekyll clean
bundle _2.5.23_ exec jekyll serve --host 127.0.0.1 --port 4000
