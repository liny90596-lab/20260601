// Define the Particle class
class Particle {
  constructor(x, y, size, color) {
    this.x = x;
    this.y = y;
    this.size = size; // Overall size of the particle
    this.color = color;
    this.isCircle = false; // Becomes true when mouse is near

    // Cell shape parameters (organic blob)
    this.outerRadius = this.size / 2;
    this.offsets = [];
    this.numVertices = 10;
    for (let i = 0; i < this.numVertices; i++) {
      this.offsets.push(random(0.8, 1.2)); // Irregularity of the cell membrane
    }
    
    this.organelles = []; // Inner cell structures
    for (let i = 0; i < 3; i++) {
      this.organelles.push({
        x: random(-this.size/4, this.size/4),
        y: random(-this.size/4, this.size/4),
        s: random(this.size * 0.05, this.size * 0.15)
      });
    }
    
    // Random movement speed
    this.vx = random(-2, 2);
    this.vy = random(-2, 2);

    // Eye parameters
    this.eyeSize = this.size * 0.15;
    this.pupilSize = this.eyeSize * 0.5;
    this.eyeOffset = this.size * 0.2; // Distance of eyes from center

    // Mouth parameters
    this.mouthSize = this.size * 0.4;
    this.mouthOffset = this.size * 0.15; // Y-offset for the mouth
  }

  update() {
    // Level speed multiplier (speed increases by 20% per level)
    let speedMultiplier = 1 + floor(score / 50) * 0.2;

    // Move the particle
    this.x += this.vx * speedMultiplier;
    this.y += this.vy * speedMultiplier;

    // Bounce off walls
    if (this.x < 0 || this.x > width) this.vx *= -1;
    if (this.y < 0 || this.y > height) this.vy *= -1;
  }

  display() {
    push();
    translate(this.x, this.y);

    // Main body
    noStroke();
    fill(this.color);
    if (this.isCircle) {
      ellipse(0, 0, this.size);
    } else {
      this.drawCellBody();
    }

    // Draw organelles (internal structures)
    fill(0, 40); // Subtle dark organelles
    for (let org of this.organelles) {
      ellipse(org.x, org.y, org.s);
    }

    // Eyes (white)
    fill(255);
    ellipse(-this.eyeOffset, -this.eyeOffset, this.eyeSize);
    ellipse(this.eyeOffset, -this.eyeOffset, this.eyeSize);

    // Pupils (black)
    fill(0);
    // Left pupil
    let eyeXLeft = this.x - this.eyeOffset;
    let eyeYLeft = this.y - this.eyeOffset;
    let angleLeft = atan2(mouseY - eyeYLeft, mouseX - eyeXLeft);
    let pupilXLeft = cos(angleLeft) * (this.eyeSize / 4);
    let pupilYLeft = sin(angleLeft) * (this.eyeSize / 4);
    ellipse(-this.eyeOffset + pupilXLeft, -this.eyeOffset + pupilYLeft, this.pupilSize);

    // Right pupil
    let eyeXRight = this.x + this.eyeOffset;
    let eyeYRight = this.y - this.eyeOffset;
    let angleRight = atan2(mouseY - eyeYRight, mouseX - eyeXRight);
    let pupilXRight = cos(angleRight) * (this.eyeSize / 4);
    let pupilYRight = sin(angleRight) * (this.eyeSize / 4);
    ellipse(this.eyeOffset + pupilXRight, -this.eyeOffset + pupilYRight, this.pupilSize);

    // Mouth (arc smile)
    stroke(0); // Black stroke for the mouth
    strokeWeight(this.size * 0.03);
    noFill();
    arc(0, this.mouthOffset, this.mouthSize, this.mouthSize * 0.7, 0, PI); // A simple arc for a smile

    pop();
  }

  // Helper function to draw an organic cell shape
  drawCellBody() {
    beginShape();
    for (let i = 0; i < this.numVertices + 3; i++) {
      let index = i % this.numVertices;
      let angle = map(index, 0, this.numVertices, 0, TWO_PI);
      let r = this.outerRadius * this.offsets[index];
      let x = cos(angle) * r;
      let y = sin(angle) * r;
      curveVertex(x, y);
    }
    endShape(CLOSE);
  }

  checkMouse(mx, my) {
    let d = dist(mx, my, this.x, this.y);
    // If mouse is within 1.5 times the outer radius, it's considered "near"
    this.isCircle = d < this.outerRadius * 1.5;
  }
}

// Missile class for the projectiles
class Missile {
  constructor(x, y, angle) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    
    // Upgrade missile stats based on score level (every 50 points)
    let level = floor(score / 50);
    this.speed = 8 + level * 2;      // Higher speed
    this.weight = 4 + level * 1.5;   // Visual thickness
    this.radius = level * 2;         // Increased hit box radius
  }

  update() {
    this.x += cos(this.angle) * this.speed;
    this.y += sin(this.angle) * this.speed;
  }

  display() {
    push();
    stroke(255, 255, 0); // Yellow missile
    strokeWeight(this.weight);
    point(this.x, this.y);
    pop();
  }

  isOffScreen() {
    return (this.x < 0 || this.x > width || this.y < 0 || this.y > height);
  }
}

// Explosion effect class
class Explosion {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.particles = [];
    for (let i = 0; i < 15; i++) {
      this.particles.push({
        x: 0, y: 0,
        vx: random(-3, 3),
        vy: random(-3, 3),
        life: 255
      });
    }
  }

  display() {
    push();
    translate(this.x, this.y);
    noStroke();
    for (let p of this.particles) {
      fill(red(this.color), green(this.color), blue(this.color), p.life);
      ellipse(p.x, p.y, 5);
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 10;
    }
    pop();
  }
}

// Global variables
let particles = [];
let missiles = [];
let explosions = [];
let score = 0;
let timerValue = 60; // Game duration in seconds
let gameState = 'playing'; // 'playing' or 'gameover'
const colorPalette = [
  '#f94144', '#f3722c', '#f8961e', '#f9844a', '#f9c74f',
  '#90be6d', '#43aa8b', '#4d908e', '#577590', '#277da1'
];
let lastParticleTime = 0;

function setup() {
  createCanvas(windowWidth, windowHeight);
  background(0); // Black background
  angleMode(RADIANS); // Ensure angleMode is RADIANS for atan2 and trig functions

  // Create initial 10 particles
  for (let i = 0; i < 10; i++) {
    addRandomParticle();
  }

  lastParticleTime = millis(); // Initialize timer for new particles
}

function draw() {
  background(0); // Clear background each frame

  if (gameState === 'playing') {
    // Handle Timer
    if (frameCount % 60 === 0 && timerValue > 0) {
      timerValue--;
    }
    if (timerValue <= 0) {
      gameState = 'gameover';
    }

    // Particle generation interval decreases as time runs out (5s -> 0.5s)
    let currentInterval = map(timerValue, 60, 0, 5000, 500);
    
    if (millis() - lastParticleTime > currentInterval) {
      addRandomParticle();
      lastParticleTime = millis();
    }

    // Handle Missiles and Collisions
    for (let i = missiles.length - 1; i >= 0; i--) {
      let m = missiles[i];
      m.update();
      m.display();

      // Check collision with particles
      for (let j = particles.length - 1; j >= 0; j--) {
        let p = particles[j];
        let d = dist(m.x, m.y, p.x, p.y);
        // Collision accounts for particle size and missile power (radius)
        if (d < (p.size / 2) + m.radius) {
          explosions.push(new Explosion(p.x, p.y, p.color));
          particles.splice(j, 1); // Destroy particle
          missiles.splice(i, 1);   // Destroy missile
          score += 10;
          break;
        }
      }

      if (missiles[i] && missiles[i].isOffScreen()) {
        missiles.splice(i, 1);
      }
    }

    // Display and update particles (Movement)
    for (let p of particles) {
      p.checkMouse(mouseX, mouseY);
      p.update();
      p.display();
    }

    // Display explosions
    for (let i = explosions.length - 1; i >= 0; i--) {
      explosions[i].display();
      if (explosions[i].particles[0].life <= 0) {
        explosions.splice(i, 1);
      }
    }

    // Draw the central Arrow indicator
    drawIndicator();

    // Display UI
    displayUI();
  } else if (gameState === 'gameover') {
    showGameOver();
  }
}

function mousePressed() {
  if (gameState === 'playing' && mouseButton === LEFT) {
    let cx = width / 2;
    let cy = height / 2;
    let angle = atan2(mouseY - cy, mouseX - cx);
    // Create new missile from center
    missiles.push(new Missile(cx, cy, angle));
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  background(0); // Redraw background on resize
}

function addRandomParticle() {
  let x = random(width);
  let y = random(height);
  
  // Particle size decreases as time runs out (50~150 -> 20~60)
  let minS = map(timerValue, 60, 0, 50, 20);
  let maxS = map(timerValue, 60, 0, 150, 60);
  let size = random(minS, maxS);
  
  let color = random(colorPalette);
  particles.push(new Particle(x, y, size, color));
}

function drawIndicator() {
  let cx = width / 2;
  let cy = height / 2;
  let angle = atan2(mouseY - cy, mouseX - cx);

  push();
  translate(cx, cy);
  rotate(angle);
  
  stroke(255);
  strokeWeight(3);
  line(0, 0, 40, 0);       // Arrow body
  line(40, 0, 30, -8);     // Arrow head top
  line(40, 0, 30, 8);      // Arrow head bottom
  
  noStroke();
  fill(255);
  ellipse(0, 0, 8);        // Center pivot point
  pop();
}

function displayUI() {
  let currentLevel = floor(score / 50) + 1;
  
  fill(255);
  noStroke();
  textSize(24);
  textAlign(LEFT);
  text("Score: " + score, 20, 40);
  text("Level: " + currentLevel, 20, 75);
  
  // Timer in the middle top
  textAlign(CENTER);
  fill(timerValue <= 10 ? '#f94144' : 255); // Turn red if time is low
  text("Time Left: " + timerValue + "s", width / 2, 40);
  textAlign(LEFT); // Reset
}

function showGameOver() {
  fill(255, 0, 0);
  textSize(64);
  textAlign(CENTER, CENTER);
  text("遊戲結束", width / 2, height / 2 - 50);
  
  fill(255);
  textSize(32);
  text("最終得分: " + score, width / 2, height / 2 + 20);
  textSize(20);
  text("重新整理網頁以再次挑戰", width / 2, height / 2 + 80);
}
