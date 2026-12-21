let configData: any = {
  development: {
    ApiUrl: "http://localhost:8000",
    WebUrl: "http://localhost:3000",
  },
  staging: {
    ApiUrl: "http://3.6.133.53:8080",
    WebUrl: "http://3.6.133.53/inxitsUAT"
  },
  production: {
    ApiUrl: "https://portal.inxits.com:8080",
    WebUrl: "https://portal.inxits.com"
  }
};

export default function (env: any) {
  return configData[env];
}