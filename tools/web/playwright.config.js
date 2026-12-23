export default {
  workers:1,
  use:{serviceWorkers:'block', launchOptions:{executablePath:process.env.CHROME_PATH,args:['--host-resolver-rules=MAP script.google.com ~NOTFOUND , MAP script.googleusercontent.com ~NOTFOUND']}},
  webServer:{reuseExistingServer:!process.env.CI,command:'python3 -m http.server 8077 --bind 127.0.0.1 --directory ../..',url:'http://127.0.0.1:8077'}
}
