var myPeerConnection = new RTCPeerConnection({
  iceServers: [
    {
      urls: "stun:stun.relay.metered.ca:80",
    },
    {
      urls: "turn:global.relay.metered.ca:80",
      username: "37af606a197446db613ce11b",
      credential: "nk7AjemxiQupguOX",
    },
    {
      urls: "turn:global.relay.metered.ca:80?transport=tcp",
      username: "37af606a197446db613ce11b",
      credential: "nk7AjemxiQupguOX",
    },
    {
      urls: "turn:global.relay.metered.ca:443",
      username: "37af606a197446db613ce11b",
      credential: "nk7AjemxiQupguOX",
    },
    {
      urls: "turns:global.relay.metered.ca:443?transport=tcp",
      username: "37af606a197446db613ce11b",
      credential: "nk7AjemxiQupguOX",
    },
  ],
});
