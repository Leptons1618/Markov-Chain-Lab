#!/bin/bash

# Automated Screenshot Generation Script
# Generates all README screenshots using Playwright

set -e

echo "🎬 Markov Learning Lab - Screenshot Generator"
echo "=============================================="
echo ""

# Check if dev server is running
if ! curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "⚠️  Dev server not running on port 3000"
    echo "📝 Starting development server..."
    echo ""
    
    # Start dev server in background
    npm run dev &
    DEV_PID=$!
    
    # Wait for server to be ready
    echo "⏳ Waiting for server to start..."
    for i in {1..30}; do
        if curl -s http://localhost:3000 > /dev/null 2>&1; then
            echo "✅ Server is ready!"
            break
        fi
        sleep 1
        echo -n "."
    done
    echo ""
else
    echo "✅ Dev server is already running"
    DEV_PID=""
fi

echo ""
echo "📸 Generating screenshots..."
echo ""

# Run screenshot generation tests
npx playwright test generate-readme-screenshots --project=chromium

RESULT=$?

# Cleanup: Kill dev server if we started it
if [ ! -z "$DEV_PID" ]; then
    echo ""
    echo "🧹 Cleaning up..."
    kill $DEV_PID 2>/dev/null || true
fi

echo ""
if [ $RESULT -eq 0 ]; then
    echo "✨ Screenshot generation complete!"
    echo "📁 Screenshots saved to: public/screenshots/"
    echo ""
    echo "Generated screenshots:"
    ls -lh public/screenshots/*.{jpeg,png,jpg} 2>/dev/null | awk '{print "  - " $9 " (" $5 ")"}'
else
    echo "❌ Screenshot generation failed"
    echo "💡 Try running with --headed flag to see what's happening:"
    echo "   npx playwright test generate-readme-screenshots --project=chromium --headed"
fi

echo ""
exit $RESULT
