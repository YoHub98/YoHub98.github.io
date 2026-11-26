/*
  Content for the Projects grid and Experience timeline.
  Each project: id, cat (filter key), title, meta, summary (card), body (modal, HTML ok),
  tags, media: {video, poster} or {image} or {icon}, links: [[label, url], ...]
*/
const GH = "https://github.com/YoHub98";

window.CATEGORIES = [
  ["all", "All"],
  ["learning", "RL & perception"],
  ["control", "Control & navigation"],
  ["automation", "Industrial automation"],
  ["mfg", "Design & manufacturing"],
];

window.PROJECTS = [
  {
    id: "uav", cat: "learning", featured: true,
    title: "UAV-to-UAV tracking in adverse weather",
    meta: "MAE 600 Learning for Autonomous Systems · Spring 2025",
    summary: "AirSim drones, YOLO detection and a PPO/LSTM agent that keeps a box on a moving target through fog, snow and debris.",
    body: `<p>Drone1 (tracker) and Drone2 (target) fly in Microsoft AirSim's neighborhood map. The target follows randomized sine, figure-8 and square patterns whose centre jumps every minute, and I add fog, snow and wind-blown leaves to make detection hard.</p>
      <p>YOLO labels the target in each tracker-camera frame. A custom Gymnasium environment turns the stream into an RL problem: the agent sees an 84×84 frame and outputs a box. The reward is IoU with the detection, with penalties for losing the target and for jittery boxes. PPO with a CNN, optionally with an LSTM (RecurrentPPO), handles the partial observability.</p>
      <p><b>Results:</b> YOLO detected the target in snow with IoU 0.73, in heavy debris with IoU 0.42, and at long range with 0.69 confidence. The RL agent improved but needs longer training and denser labels to converge. When publishing the code I fixed a reward bug (every frame was scored against one fixed box), the action parameterization and train/test preprocessing mismatches.</p>`,
    tags: ["AirSim", "YOLOv8", "PPO", "RecurrentPPO", "Gymnasium", "OpenCV"],
    media: { video: "media/uav-yolo-debris.mp4", poster: "media/uav-yolo-debris.jpg" },
    links: [["Code", `${GH}/uav-tracking-airsim-rl`], ["Report (PDF)", `${GH}/uav-tracking-airsim-rl/blob/main/docs/LAS_Final_Report.pdf`], ["Slides (PDF)", `${GH}/uav-tracking-airsim-rl/blob/main/docs/LAS_Final_Seminar.pdf`]],
  },
  {
    id: "sheep", cat: "learning",
    title: "Multi-agent sheep herding with PPO",
    meta: "MAE 600 · custom Gymnasium environment",
    summary: "Five learned sheepdogs push a 50-sheep flock to a goal using a 112-dimensional observation and a shaped reward.",
    body: `<p>I built the environment from scratch. Each sheep is repelled by every dog with strength proportional to 1/distance, and the dogs' velocities come from the policy (a 10-dimensional continuous action).</p>
      <p>The reward combines progress of the flock's centroid toward the goal (×2000), a penalty on flock spread (×4), a penalty on the average sheep-to-nearest-dog distance (×1.2), and a +40 bonus for arriving as a tight group. A V-formation rule behind the flock helps the policy, and it is now a flag, so the task can also be trained as pure RL.</p>`,
    tags: ["PPO", "Multi-agent", "Reward design", "Gymnasium"],
    media: { video: "media/sheep-herding.mp4", poster: "media/sheep-herding.jpg" },
    links: [["Code", `${GH}/rl-control-experiments/tree/main/sheep_herding`]],
  },
  {
    id: "cheetah", cat: "learning",
    title: "HalfCheetah: default vs custom feature extractor",
    meta: "MAE 600 · MuJoCo",
    summary: "PPO locomotion with a deeper 512-256-256 feature extractor and observation normalization.",
    body: `<p>I compared default PPO with a custom feature-extractor network on MuJoCo's HalfCheetah-v5 over runs of 100k–300k steps. Default PPO reached episode rewards of about 250–325. The custom extractor, combined with normalized observations, a lower learning rate and a small entropy bonus, learned faster, with lower and steadier losses and explained variance approaching 1.</p>`,
    tags: ["PPO", "MuJoCo", "PyTorch", "TensorBoard"],
    media: { video: "media/halfcheetah.mp4", poster: "media/halfcheetah.jpg" },
    links: [["Code", `${GH}/rl-control-experiments/tree/main/half_cheetah`]],
  },
  {
    id: "mountaincar", cat: "learning",
    title: "MountainCar: A2C and reward shaping",
    meta: "MAE 600 · sparse-reward control",
    summary: "Getting an under-powered car over the hill: A2C hyperparameter study and energy-based reward shaping.",
    body: `<p>MountainCarContinuous has almost no learning signal until the car first reaches the flag by chance, so A2C often learns to stand still. I compared the default settings with a higher entropy coefficient and a lower GAE λ, and then added potential-based shaping on the car's mechanical energy (v²/2 plus gravitational potential). This rewards building momentum without changing which policy is optimal.</p>`,
    tags: ["A2C", "Reward shaping", "Gymnasium"],
    media: { video: "media/mountaincar.mp4", poster: "media/mountaincar.jpg" },
    links: [["Code", `${GH}/rl-control-experiments/tree/main/mountain_car`]],
  },
  {
    id: "miniworld", cat: "learning",
    title: "Learning to navigate from pixels (MiniWorld)",
    meta: "MAE 600 · 3D first-person environment",
    summary: "A CNN policy learns to reach a goal box from raw 80×60 camera images, including a custom room with an obstacle.",
    body: `<p>PPO with a convolutional policy on MiniWorld's OneRoom task, and on a custom room where a red box blocks the path to the green goal. The custom room limits actions to turn-left / turn-right / forward and adds +10 at the goal.</p>`,
    tags: ["PPO", "CNN policy", "MiniWorld"],
    media: { video: "media/miniworld-room.mp4", poster: "media/miniworld-room.jpg" },
    links: [["Code", `${GH}/rl-control-experiments/tree/main/miniworld_room`]],
  },
  {
    id: "f1", cat: "control",
    title: "Formula 1 lap-time controller",
    meta: "MAE 502 Vehicle Control Systems · Spring 2025 · team Max-JetSpeed",
    summary: "Speed and steering control for a rear-wheel-drive F1 model around the Circuit of the Americas, inside tire-force limits.",
    body: `<p>The goal was the fastest lap of the 5.5 km Circuit of the Americas without exceeding the limits on lateral tire force, steering angle, steering rate and driving force.</p>
      <p><b>Steering:</b> heading error plus a Stanley-style cross-track term, curvature feed-forward, and adaptive PI with rate clamping. <b>Speed:</b> a "smart clamp" looks 10–30 m ahead, limits speed to the friction-safe corner speed, and boosts speed again on straights.</p>
      <p><b>Results:</b> an aggressive run finished the lap in 187.65 s but broke the force limits about 400 times. The final, constraint-safe controller completed the lap in 927.35 s with zero violations.</p>`,
    tags: ["MATLAB", "Vehicle dynamics", "Path tracking", "PI control"],
    media: { image: "media/f1-runs.png", fit: true },
    links: [["Code", `${GH}/f1-lap-time-controller`], ["Report (PDF)", `${GH}/f1-lap-time-controller/blob/main/docs/F1_Lap_Time_Report.pdf`]],
  },
  {
    id: "bug2", cat: "control",
    title: "TurtleBot3 Bug2 navigation",
    meta: "Coursework · ROS · Gazebo",
    summary: "A state-machine Bug2 planner that switches between goal-seeking and wall-following using sectorized LiDAR.",
    body: `<p>A TurtleBot3 in Gazebo reaches a goal through a maze of walls. LaserScan data is split into directional sectors. The robot drives along the start-to-goal line (the m-line) until it hits an obstacle, follows the wall, and leaves it when it meets the m-line again closer to the goal.</p>`,
    tags: ["ROS", "Gazebo", "TurtleBot3", "LiDAR", "Bug2"],
    media: { video: "media/turtlebot-bug2.mp4", poster: "media/turtlebot-bug2.jpg" },
    links: [],
  },
  {
    id: "coppelia", cat: "automation",
    title: "Vision-based reject station on a conveyor",
    meta: "Industrial Automation · UB · Fall 2024",
    summary: "MATLAB reads a CoppeliaSim vision sensor, classifies parts by colour and fires a prismatic actuator to reject them.",
    body: `<p>A simulated conveyor line in CoppeliaSim (V-REP) is controlled from MATLAB through the remote API. A vision sensor's image is thresholded into a binary mask to identify each part. A proximity sensor times the part's arrival, and a MATLAB-controlled prismatic joint pushes rejects off the line.</p>`,
    tags: ["CoppeliaSim", "MATLAB", "Machine vision", "Remote API"],
    media: { video: "media/coppelia-conveyor.mp4", poster: "media/coppelia-conveyor.jpg" },
    links: [],
  },
  {
    id: "ur3", cat: "automation",
    title: "UR3 kinematics, path planning and pick-and-place",
    meta: "Industrial Automation · UB · Fall 2024",
    summary: "DH frames, forward/inverse kinematics and potential-field planning for a UR3e, plus 0.1 mm pick-and-place on hardware.",
    body: `<p>I derived the coordinate frames and DH parameters from scratch and solved forward and inverse kinematics, the Jacobian and singularity checks. Using workspace potential fields and gradient descent, I planned UR3e paths in MATLAB with 95% accuracy from the initial to the final joint configuration (the hero animation on this page uses the same idea).</p>
      <p>On the real arm I programmed a UR3 with a Robotiq gripper for pick-and-place with 0.1 mm repeatability, tuning MoveJ/MoveL setpoints for a 20% cycle-time gain. In the same course I designed PLC ladder logic in Velocio for a smart warehouse that synchronizes conveyors, photo-switches, counters and actuators at 99% precision.</p>`,
    tags: ["UR3e", "Kinematics", "Potential fields", "MATLAB", "PLC"],
    media: { icon: "arm" },
    links: [],
  },
  {
    id: "dlp", cat: "mfg",
    title: "DLP 3D printer for soft robotics",
    meta: "Advanced Manufacturing Lab, UB · research assistant",
    summary: "Designed and built a DLP resin printer and cut stair-stepping by 75% for self-actuating soft-robot parts.",
    body: `<p>I engineered a complete DLP printer, then optimized light intensity, linear-stage motion and resin flow with precursor polymers. Stair-stepping on curved surfaces dropped by 75%, which made it possible to print self-actuating parts for soft robotics. I also designed and FDM-printed 10+ custom assembly parts, saving about 65% in material.</p>`,
    tags: ["DLP", "Additive manufacturing", "Soft robotics", "Mechatronics"],
    media: { icon: "printer" },
    links: [],
  },
  {
    id: "ecocar", cat: "control",
    title: "EcoCAR: LiDAR localization for a Cadillac LYRIQ",
    meta: "Illinois Tech EcoCAR EV Challenge · 2023–24",
    summary: "OS1 LiDAR capture, localization and path planning for a connected and automated vehicle in ROS 2.",
    body: `<p>As part of the Connected & Automated Vehicles team, I captured real-time data from an Ouster OS1 LiDAR and worked on localization, mapping and path planning with ROS 2 Humble in RViz, Gazebo and Unity. Localization accuracy improved by 15%. I also wrote and ran 25+ test scenarios for adaptive cruise control, lane centering and auto-park.</p>`,
    tags: ["ROS 2", "LiDAR", "Localization", "ADAS testing"],
    media: { icon: "car" },
    links: [],
  },
  {
    id: "vex", cat: "mfg",
    title: "VEX competition robot",
    meta: "Illinois Tech · VEX Slam & Jam, Purdue · 2024",
    summary: "Designed in CATIA, 3D-printed 20+ parts and programmed autonomous routines. Won the Sportsmanship Award.",
    body: `<p>I took the robot from CAD to competition: designed it in CATIA V5, 3D-printed more than 20 parts, assembled and debugged it, and programmed the autonomous period in VEXcode. At the Slam & Jam competition at Purdue University the team received the Sportsmanship Award.</p>`,
    tags: ["CATIA V5", "3D printing", "VEXcode", "Competition"],
    media: { image: "media/vex-purdue.jpg" },
    links: [],
  },
];

window.EXPERIENCE = [
  { when: "May 2025 – Aug 2025", role: "Robotic Controls Intern", org: "Conveyor & Automation Technologies · Maryland",
    text: "Programmed PLCs, HMIs and FANUC robot controllers, and tested the programs on machine cells and conveyor systems under a senior controls engineer. Helped with on-site I/O checks, system start-up, tuning and debugging.",
    photo: "media/internship-cat.jpg" },
  { when: "Feb 2025 – May 2025", role: "Research Assistant, Mechanical/Electrical", org: "DRONES Lab × MOOG · Safer Autonomous Vehicles, UB",
    text: "Worked with MOOG on retrofitting a construction excavator for autonomy, using NVIDIA Jetson Orin computers running ROS 2 for autonomous control." },
  { when: "Mar 2025 – May 2025", role: "Robotics Procurement Student Assistant", org: "DREAMS Lab, UB",
    text: "Researched, quoted, ordered and inspected robots and lab equipment as part of a $150K+ equipment plan that gives students from many backgrounds hands-on access." },
  { when: "Jan 2025 – May 2025", role: "Graduate Student Assistant", org: "Robotics / Manufacturing course, UB",
    text: "Supported, graded and trained students in product design, material selection, fabrication, extrusion, drawing and forging. Class performance rose 25% over previous years." },
  { when: "Sep 2024 – May 2025", role: "Research Assistant", org: "Advanced Manufacturing Laboratory, UB",
    text: "Designed and built a DLP printer and reduced stair-stepping by 75% for self-actuating soft-robotics parts. Supported the lab's 3D printers and printed custom assembly parts." },
  { when: "Dec 2020 – Aug 2023", role: "Python Developer", org: "Cognizant Technology Solutions · India",
    text: "Led a team of 3 to develop and automate 35+ solution design documents for a New York health-insurance client using Python, SQL, Cognos, ERP and ETL tools." },
  { when: "Jul 2019 – Aug 2019", role: "Mechanical Engineering Intern", org: "Bangalore Aircraft Industries · India",
    text: "Designed and fabricated an aircraft spar structure from scratch in CATIA V5." },
];
