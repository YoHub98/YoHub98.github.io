/*
  Edit this file to change the Projects and Gallery sections.
  - image: any image URL or a local path like "images/my-photo.jpg"
  - video: optional mp4 URL/path. If set, the card shows the video (hover to play)
  - links: [label, url] pairs
*/
const DEMO_VIDEO = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

window.PROJECTS = [
  { cat: "vision",   kind: "01 / Manipulation", title: "Vision-based pick-and-place on a robot arm",
    text: "Placeholder: a camera detects and localizes objects, and the arm plans and executes pick-and-place with grasp selection.",
    tags: ["Robot arm", "Manipulation", "Vision"], image: "https://picsum.photos/seed/proj-arm/800/450",
    links: [["Project details", "#"], ["Watch the demo", "https://www.youtube.com/"]] },
  { cat: "hardware", kind: "02 / Aerial", title: "Custom quadrotor: outdoor flight",
    text: "Placeholder: hand-built quadrotor on a PX4 stack with calibration and PID tuning, flown in outdoor field tests.",
    tags: ["Quadrotor", "PX4", "PID tuning"], image: "https://picsum.photos/seed/proj-drone/800/450",
    links: [["Project details", "#"], ["Watch the flight", "https://www.youtube.com/"]] },
  { cat: "hardware", kind: "03 / Locomotion", title: "Legged robot over uneven terrain",
    text: "Placeholder: foothold selection from a 3D occupancy map with spline-based leg trajectories.",
    tags: ["Legged robot", "Octomap", "Planner"], image: "https://picsum.photos/seed/proj-legged/800/450",
    links: [["Project details", "#"]], note: "Field project" },
  { cat: "control",  kind: "04 / Planning", title: "Jerk-minimized trajectory planner",
    text: "Placeholder: local trajectory optimization with polynomial paths and time-indexed collision checking.",
    tags: ["Trajectory optimization", "Self-driving"], image: "https://picsum.photos/seed/proj-plan/800/450", video: DEMO_VIDEO,
    links: [["Project details", "#"], ["Code on GitHub", "https://github.com/YoHub98"]] },
  { cat: "vision",   kind: "05 / Estimation", title: "Particle filter localization",
    text: "Placeholder: pose estimation from odometry and LiDAR with a likelihood-field measurement model.",
    tags: ["Particle filter", "LiDAR"], image: "https://picsum.photos/seed/proj-mcl/800/450", video: DEMO_VIDEO,
    links: [["Project details", "#"]], note: "Estimation study" },
  { cat: "control",  kind: "06 / Mission control", title: "GPS-denied UAV navigation",
    text: "Placeholder: a ROS 2 mission stack that monitors localization health, follows waypoints, and holds when pose is lost.",
    tags: ["ROS 2", "VIO", "State machine"], image: "https://picsum.photos/seed/proj-vio/800/450",
    links: [["Project details", "#"], ["Code on GitHub", "https://github.com/YoHub98"]] },
  { cat: "learning", kind: "07 / Reinforcement learning", title: "PPO in a multi-agent herding environment",
    text: "Placeholder: a custom Gymnasium environment trained with PPO, evaluated on goal progress and group compactness.",
    tags: ["PPO", "Gymnasium", "Multi-agent"], image: "https://picsum.photos/seed/proj-rl/800/450", video: DEMO_VIDEO,
    links: [["Project details", "#"], ["Code on GitHub", "https://github.com/YoHub98"]] },
  { cat: "vision",   kind: "08 / Computer vision", title: "Panorama stitching with SIFT and RANSAC",
    text: "Placeholder: feature matching, homography estimation and blending of overlapping photos into a panorama.",
    tags: ["OpenCV", "SIFT", "RANSAC"], image: "https://picsum.photos/seed/proj-pano/800/450",
    links: [["Project details", "#"], ["Code on GitHub", "https://github.com/YoHub98"]] },
  { cat: "learning", kind: "09 / Simulation", title: "Mobile robot in ROS 2 and Gazebo",
    text: "Placeholder: differential-drive simulation with camera, lidar and IMU, guarded velocity commands and tests.",
    tags: ["ROS 2", "Gazebo", "Testing"], image: "https://picsum.photos/seed/proj-gazebo/800/450",
    links: [["Project details", "#"], ["Code on GitHub", "https://github.com/YoHub98"]] }
];

window.GALLERY = [
  { seed: "lab-group", w: 960, h: 540, cap: "Lab group photo" },
  { seed: "conference", w: 600, h: 900, cap: "At a robotics conference" },
  { seed: "field-test", w: 960, h: 720, cap: "Field test day" },
  { seed: "drone-build", w: 720, h: 960, cap: "Drone build" },
  { seed: "poster", w: 960, h: 640, cap: "Poster presentation" },
  { seed: "workshop", w: 960, h: 720, cap: "Teaching a workshop" },
  { seed: "hackathon", w: 960, h: 600, cap: "Hackathon team" },
  { seed: "robot-arm", w: 720, h: 900, cap: "Robot arm setup" },
  { seed: "outdoor", w: 960, h: 540, cap: "Outdoor flight" }
].map(g => ({
  thumb: `https://picsum.photos/seed/${g.seed}/${g.w}/${g.h}`,
  full: `https://picsum.photos/seed/${g.seed}/${g.w * 2}/${g.h * 2}`,
  w: g.w, h: g.h, cap: g.cap
}));
