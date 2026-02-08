(function () {
  'use strict';

  var envelope = document.querySelector('.envelope');
  var prompt = document.querySelector('.open-prompt');
  var promptText = document.querySelector('.open-prompt-text');
  var promptActions = document.querySelector('.open-prompt-actions');
  var yesButton = document.querySelector('.prompt-button');
  var detailsButton = document.querySelector('.prompt-yes-details');
  var heartAnts = document.querySelectorAll('.heart-ant');
  var envelopeScene = document.querySelector('.envelope-scene');
  var noButton = document.querySelector('.prompt-button-secondary');

  if (!envelope) {
    return;
  }

  var rotationX = -8;
  var rotationY = 180;
  var isDragging = false;
  var lastX = 0;
  var lastY = 0;

  function applyRotation() {
    envelope.style.transform = 'rotateX(' + rotationX + 'deg) rotateY(' + rotationY + 'deg)';
  }

  applyRotation();

  envelope.addEventListener('click', function () {
    if (isDragging) {
      return;
    }
    var isOpen = envelope.classList.toggle('is-open');
    envelope.setAttribute('aria-expanded', String(isOpen));
    envelope.setAttribute('aria-label', isOpen ? 'Close envelope' : 'Open envelope');
    if (prompt) {
      prompt.classList.toggle('is-visible', isOpen);
    }
  });

  envelope.addEventListener('pointerdown', function (event) {
    isDragging = false;
    lastX = event.clientX;
    lastY = event.clientY;
    envelope.setPointerCapture(event.pointerId);
  });

  envelope.addEventListener('pointermove', function (event) {
    if (!envelope.hasPointerCapture(event.pointerId)) {
      return;
    }
    var deltaX = event.clientX - lastX;
    var deltaY = event.clientY - lastY;
    if (Math.abs(deltaX) > 2 || Math.abs(deltaY) > 2) {
      isDragging = true;
    }
    rotationY += deltaX * 0.4;
    rotationX -= deltaY * 0.4;
    lastX = event.clientX;
    lastY = event.clientY;
    applyRotation();
  });

  envelope.addEventListener('pointerup', function (event) {
    envelope.releasePointerCapture(event.pointerId);
    setTimeout(function () {
      isDragging = false;
    }, 0);
  });

  if (prompt && noButton) {
    var hoverCount = 0;
    var swapDisabled = false;

    var lastHoverAt = 0;
    var lastSwapAt = 0;
    var hoverCooldownMs = 600;

    var onClicked = function () {
      if (swapDisabled) {
        return;
      }
      promptActions.classList.add('is-swapped');
    };
    var resetButtons = function () {
      promptActions.classList.remove('is-swapped');
    };

    var toggleButtons = function () {
      if (promptActions.classList.contains('is-swapped')) {
        resetButtons();
      } else {
        onClicked();
      }
    };

    var registerHover = function () {
      if (swapDisabled) {
        return;
      }
      var now = Date.now();
      if (now - lastHoverAt >= hoverCooldownMs) {
        hoverCount += 1;
        lastHoverAt = now;
      }
      if (hoverCount >= 5) {
        swapDisabled = true;
        promptActions.classList.add('is-disabled');
        resetButtons();
      }
    };

    noButton.addEventListener('click', function () {
      var now = Date.now();
      if (swapDisabled || hoverCount >= 5 || now - lastSwapAt < hoverCooldownMs) {
        return;
      }
      toggleButtons();
      lastSwapAt = now;
      registerHover();
      return;
    });
    noButton.addEventListener('click', function () {
      if (!swapDisabled && hoverCount < 5) {
        return;
      }
      prompt.classList.add('is-no-selected');
      if (promptText) {
        promptText.textContent = '';
      }
    });

  }

  if (prompt && yesButton) {
    yesButton.addEventListener('click', function () {
      prompt.classList.add('is-yes-selected');
      if (promptText) {
        promptText.textContent = '';
      }
    });
  }

  if (prompt && detailsButton) {
    detailsButton.addEventListener('click', function () {
      prompt.classList.add('is-details-visible');
    });
  }

  var clamp = function (value, min, max) {
    return Math.max(min, Math.min(max, value));
  };

  var initAnt = function (heartAnt, seedOffset) {
    var antPosX = window.innerWidth / 2 + seedOffset;
    var antPosY = window.innerHeight / 2 + seedOffset;
    var targetX = antPosX;
    var targetY = antPosY;
    var antLastX = antPosX;
    var antLastY = antPosY;
    var antSpeed = 0.02;

    var pickTarget = function () {
      var padding = 10;
      var offsetX = heartAnt.offsetWidth / 2;
      var offsetY = heartAnt.offsetHeight / 2;
      var minX = padding + offsetX;
      var maxX = window.innerWidth - padding - offsetX;
      var minY = padding + offsetY;
      var maxY = window.innerHeight - padding - offsetY;

      if (maxX <= minX || maxY <= minY) {
        targetX = window.innerWidth / 2;
        targetY = window.innerHeight / 2;
        return;
      }

      targetX = Math.random() * (maxX - minX) + minX;
      targetY = Math.random() * (maxY - minY) + minY;
    };

    if (envelopeScene) {
      var envelopeRect = envelopeScene.getBoundingClientRect();
      antPosX = envelopeRect.left + envelopeRect.width / 2 + seedOffset;
      antPosY = envelopeRect.top + envelopeRect.height / 2 + seedOffset;
      targetX = antPosX;
      targetY = antPosY;
      antLastX = antPosX;
      antLastY = antPosY;
    }

    pickTarget();
    setInterval(pickTarget, 700 + Math.abs(seedOffset) * 5);

    var lastTrackAt = 0;
    var trackIntervalMs = 140;
    var lastTrackAngle = 0;

    var leaveTrack = function (x, y, angle) {
      var track = document.createElement('span');
      track.className = 'heart-ant-track';
      track.style.left = x + 'px';
      track.style.top = y + 'px';
      track.style.transform = 'translate(-50%, -50%) rotate(' + angle + 'deg)';
      document.body.appendChild(track);
      setTimeout(function () {
        if (track.parentNode) {
          track.parentNode.removeChild(track);
        }
      }, 3200);
    };

    var animateAnt = function () {
      antPosX += (targetX - antPosX) * antSpeed;
      antPosY += (targetY - antPosY) * antSpeed;

      var offsetX = heartAnt.offsetWidth / 2;
      var offsetY = heartAnt.offsetHeight / 2;
      var padding = 10;

      antPosX = clamp(antPosX, offsetX + padding, window.innerWidth - offsetX - padding);
      antPosY = clamp(antPosY, offsetY + padding, window.innerHeight - offsetY - padding);
      var angle = Math.atan2(antPosY - antLastY, antPosX - antLastX);
      var rotation = angle * (180 / Math.PI) + 180;
      lastTrackAngle = rotation;

      heartAnt.style.transform =
        'translate(' + (antPosX - offsetX) + 'px, ' + (antPosY - offsetY) + 'px) rotate(' + rotation + 'deg)';

      antLastX = antPosX;
      antLastY = antPosY;

      var now = Date.now();
      if (now - lastTrackAt >= trackIntervalMs) {
        leaveTrack(antPosX, antPosY, lastTrackAngle);
        lastTrackAt = now;
      }
      requestAnimationFrame(animateAnt);
    };

    animateAnt();
  };

  if (heartAnts.length) {
    heartAnts.forEach(function (ant, index) {
      var seedOffset = index === 0 ? 0 : 24;
      initAnt(ant, seedOffset);
    });
  }
})();
