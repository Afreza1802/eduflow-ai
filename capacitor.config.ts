const config = {
  appId: "id.eduflow.app",
  appName: "EduFlow AI",
  webDir: "out",
  server: {
    androidScheme: "https",
    // Untuk development lokal bersama Next.js server:
    // url: "http://10.0.2.2:3000",
    // cleartext: true,
  },
  plugins: {
    LocalNotifications: {
      smallIcon: "ic_stat_icon_config_sample",
      iconColor: "#4F46E5",
      sound: "beep.wav",
    },
  },
};

export default config;
