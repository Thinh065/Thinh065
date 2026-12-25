// Vị trí từng góc làm việc trong phòng, dùng chung cho trang portfolio và VanPhongAI.
// at: vị trí nhìn (đích, hướng máy, độ cao, khoảng cách); box: vùng bấm; floor: chữ sơn trên sàn (tâm, hướng, cao chữ)
export const CHO = {
  vanphongai: { more_box: [[-.35, .7, .1], [1.6, 2.5, 1.95]], at: [[.8, .05, .95], -53, 24, 6.3], box: [[-.95, -2.2, 0], [2.5, 1, 1.2]], pin: [1.5, -.55, 1.5], floor: [[.42, -4.3], 0, .52], people: ['claude', 'tho1', 'tho2', 'tho3'] },
  thuky: { at: [[-3.3, 3.85, 1.2], -50, 19, 4.7], box: [[-4.6, 2.6, 0], [-1.75, 4.5, 2.7]], pin: [-3.2, 4.1, 1.72], floor: [[-3.55, 2.45], 0, .46], people: ['thuky'] },
  trainai: { at: [[-4.75, 1.35, 1.2], -31, 19, 4.7], box: [[-5.4, .0, 0], [-3.75, 3.9, 2.7]], pin: [-5, 1.3, 1.72], floor: [[-3.0, .45], 90, .46], people: ['trainai'] },
  projtt: { at: [[3.25, 3.85, 1.25], -64, 18, 4.7], box: [[1.95, 2.6, 0], [5.3, 4.5, 2.7]], pin: [3.4, 4.1, 1.75], floor: [[2.75, 2.25], 0, .46], people: ['projtt'] },
  kurotsuki: { at: [[-4.8, -2.95, 1.2], -29, 19, 4.8], box: [[-5.4, -4.7, 0], [-3.75, -1.7, 2.8]], pin: [-5, -3.1, 1.6], floor: [[-3.0, -2.75], 90, .44], people: ['kuro'] },
};
export const FACE = { thuky: 180, projtt: 180, trainai: -90, kuro: -90, claude: 0, tho1: -90 - .95 * 57.2958 - 90, tho2: -90 + .22 * 57.2958 - 90, tho3: -90 + 1.42 * 57.2958 - 90 };
