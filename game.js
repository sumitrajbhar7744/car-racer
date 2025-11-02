// Simple mobile-friendly car racing game using Phaser 3
const WIDTH  = Math.min(window.innerWidth, 480);
const HEIGHT = Math.min(window.innerHeight, 900);

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: WIDTH,
  height: HEIGHT,
  backgroundColor: '#222',
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: 0 }, debug: false }
  },
  scene: { preload, create, update }
};
const game = new Phaser.Game(config);

let player, obstacles, cursors, speed = 220, score = 0, scoreText;
let accelX = 0;

function preload() {
  this.load.image('road', 'https://i.imgur.com/3b7Qm0s.png');
  this.load.image('car',  'https://i.imgur.com/4ZQ0K6F.png');
  this.load.image('cone', 'https://i.imgur.com/3R6hHfK.png');
  this.load.image('btnL', 'https://i.imgur.com/nPZ7Y2p.png');
  this.load.image('btnR', 'https://i.imgur.com/Vs2s0bx.png');
}

function create() {
  this.road = this.add.tileSprite(WIDTH/2, HEIGHT/2, WIDTH, HEIGHT, 'road');
  player = this.physics.add.sprite(WIDTH/2, HEIGHT - 130, 'car').setScale(0.17).setDepth(2);
  player.setCollideWorldBounds(true);
  obstacles = this.physics.add.group();
  this.time.addEvent({ delay: 750, callback: spawnObstacle, callbackScope: this, loop: true });
  this.physics.add.overlap(player, obstacles, hitObstacle, null, this);
  score = 0;
  scoreText = this.add.text(10, 10, 'Score: 0', { fontSize: '18px', fill: '#fff' });

  this.input.on('pointerdown', (pointer) => {
    if (pointer.x < WIDTH/2) accelX = -1;
    else accelX = 1;
  });
  this.input.on('pointerup', () => accelX = 0);

  const btnSize = Math.round(WIDTH * 0.16);
  const leftBtn = this.add.image(40, HEIGHT - 60, 'btnL').setScrollFactor(0).setInteractive().setDisplaySize(btnSize, btnSize).setAlpha(0.9);
  const rightBtn = this.add.image(WIDTH - 40, HEIGHT - 60, 'btnR').setScrollFactor(0).setInteractive().setDisplaySize(btnSize, btnSize).setAlpha(0.9);
  leftBtn.on('pointerdown', () => accelX = -1);
  leftBtn.on('pointerup', () => accelX = 0);
  rightBtn.on('pointerdown', () => accelX = 1);
  rightBtn.on('pointerup', () => accelX = 0);

  cursors = this.input.keyboard.createCursorKeys();

  if (window.DeviceOrientationEvent) {
    window.addEventListener('deviceorientation', (evt) => {
      if (evt.gamma !== null) {
        let g = Phaser.Math.Clamp(evt.gamma / 20, -1.5, 1.5);
        accelX = Math.abs(g) < 0.15 ? 0 : g;
      }
    }, true);
  }
}

function update(time, dt) {
  this.road.tilePositionY -= 6 + Math.min(12, score / 40);

  let vx = 0;
  if (cursors.left.isDown) vx = -speed;
  else if (cursors.right.isDown) vx = speed;
  else if (accelX !== 0) vx = accelX * speed;

  player.setVelocityX(vx);

  if (player.x < 24) player.x = 24;
  if (player.x > WIDTH - 24) player.x = WIDTH - 24;

  obstacles.children.iterate(child => {
    if (!child) return;
    if (child.y > HEIGHT + 80) {
      child.destroy();
      score += 1;
      scoreText.setText('Score: ' + score);
    }
  });
}

function spawnObstacle() {
  const margin = 30;
  const x = Phaser.Math.Between(margin, WIDTH - margin);
  const obs = obstacles.create(x, -40, 'cone').setScale(0.12);
  const vy = Phaser.Math.Between(180 + Math.floor(score / 6), 300 + Math.floor(score / 3));
  obs.setVelocityY(vy);
  obs.setImmovable(true);
  obs.setCircle(Math.max(obs.displayWidth/2, 10));
}

function hitObstacle(player, obs) {
  this.cameras.main.shake(250, 0.01);
  this.physics.pause();
  player.setTint(0xff0000);
  scoreText.setText('Game Over • Score: ' + score + ' • Tap to restart');
  this.input.once('pointerdown', () => {
    this.scene.restart();
  });
}
