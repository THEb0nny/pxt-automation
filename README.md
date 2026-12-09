# Automation Extension for MakeCode

Various algorithm for Systems & Control operations for Microsoft MakeCode editors.

## How to use this library?

In your MakeCode editor, click on the gearwheel menu and click "Extensions", search for "automation"
and select this project.

## PID controller

A Proportional-Integral-Derivative control is a classic control structure in automation.
The user needs to define 3 gains (``Kp``, ``Ki``, ``Kd``) to tune the controller.
Four pre-allocated instances are available: ``pid1``–``pid4``.

See Reference: [Feedback System, Karl Johan Astrom & Rickard M. Murry](https://press.princeton.edu/titles/8701.html)

* ``setGains(kp, ki, kd, b?)``: sets the PID gains (and optional setpoint weight ``b``).
* ``setPoint(ysp)``: sets the target setpoint.
* ``setControlSaturation(low, high)``: limits the output range ``[low, high]`` (disabled when ``low >= high``).
* ``setDerivativeFilter(N)``: sets the derivative filter gain (clamped to ``2..20``).
* ``reset()``: resets the internal integral and derivative state (recommended after changing gains or limits).
* ``compute(timestep, y)``: computes the control output for ``timestep`` (ms) and current state ``y``.

```blocks
let v = 0;
automation.pid1.setGains(1, 0.01, 0.001);
automation.pid1.setPoint(10);
automation.pid1.setControlSaturation(-100, 100);
automation.pid1.reset();
for (let i = 0; i < 10; ++i) {
    v = automation.pid1.compute(20, 5);
}
```

## Behaviors

A priority-based behavior robotics control system (inspired by Brooks' subsumption architecture).
Subclass ``automation.Behavior`` and override ``shouldRun()``, ``run()``, and optionally ``update(elapsed)``, then register instances in priority order (highest priority first) with ``automation.addBehavior(...)``.

```typescript
class ObstacleBehavior extends automation.Behavior {
    shouldRun(): boolean {
        return false; // return true when behavior should take over
    }

    run(): void {
        while (this.active) {
            // perform behavior actions
            pause(20);
        }
    }
}

automation.addBehavior(new ObstacleBehavior());
```

## Moving Average Filter

Smooths noisy sensor readings over a sliding window of samples.
Four pre-allocated instances are available: ``movingAverageFilter1``–``movingAverageFilter4`` (default window length is ``5``).

* ``setLength(length)``: sets the number of samples in the window and resets the buffer.
* ``filter(newValue)``: adds a sample and returns the current average.

```blocks
let r = 0;
automation.movingAverageFilter1.setLength(5);
for (let i = 0; i < 10; ++i) {
    r = automation.movingAverageFilter1.filter(Math.random());
}
```

## Supported targets

* for PXT/maker
* for PXT/adafruit
* for PXT/codal
* for PXT/ev3

## License

MIT

## Code of Conduct

This project has adopted the [Microsoft Open Source Code of Conduct](https://opensource.microsoft.com/codeofconduct/). For more information see the [Code of Conduct FAQ](https://opensource.microsoft.com/codeofconduct/faq/) or contact [opencode@microsoft.com](mailto:opencode@microsoft.com) with any additional questions or comments.
