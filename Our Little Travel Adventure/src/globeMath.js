const DEG_TO_RAD = Math.PI / 180;

export function projectGlobePoint(latitude, longitude, yaw = 0, pitch = 0) {
  const latitudeRad = latitude * DEG_TO_RAD;
  const longitudeRad = longitude * DEG_TO_RAD;
  const yawRad = yaw * DEG_TO_RAD;
  const pitchRad = pitch * DEG_TO_RAD;
  const cosLatitude = Math.cos(latitudeRad);
  const x = cosLatitude * Math.sin(longitudeRad);
  const y = Math.sin(latitudeRad);
  const z = cosLatitude * Math.cos(longitudeRad);
  const rotatedX = x * Math.cos(yawRad) + z * Math.sin(yawRad);
  const yawZ = -x * Math.sin(yawRad) + z * Math.cos(yawRad);
  const rotatedY = y * Math.cos(pitchRad) - yawZ * Math.sin(pitchRad);
  const depth = y * Math.sin(pitchRad) + yawZ * Math.cos(pitchRad);
  return { x: 50 + rotatedX * 45, y: 50 - rotatedY * 45, depth };
}

export function getCanvasScale(viewportWidth, devicePixelRatio) {
  if (viewportWidth < 700) return 0.85;
  return Math.min(devicePixelRatio || 1, 1.25);
}
