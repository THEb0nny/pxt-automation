namespace automation {

    /**
     * A PID controller.
     * 
     * Reference: Feedback System, Karl Johan Astrom & Rickard M. Murry.
     */
    //% fixedInstances
    export class PIDController {
        
        //% blockCombine 
        public kp: number; // Proportional gain

        //% blockCombine
        public ki: number; // Integral gain

        //% blockCombine
        public kd: number; // Derivative gain

        //% blockCombine
        public kt: number; // Anti windup recovery, 0..1

        //% blockCombine
        public N: number; // Derivative gain limit
        
        //% blockCombine
        public b: number; // Proportional set point weight
        
        //% blockCombine
        public ysp: number; // Set point

        //% blockCombine
        public y: number; // Current state value
        
        //% blockCombine
        public u: number; // Current control value
        
        //% blockCombine
        public ulow: number; // Minimum control value
        
        //% blockCombine
        public uhigh: number; // Maximum control value

        // Assign this value to log internal data
        public log: (name: string, value: number) => void;

        private I: number;
        private D: number;

        constructor() {
            this.kp = 1;
            this.ki = 0;
            this.kd = 0;
            this.kt = 0.5;
            this.b = 1;
            this.ulow = 0;
            this.uhigh = 0;
            this.N = 2;
            this.ysp = 0;
            this.y = 0;
            this.u = 0;
            this.reset();
        }

        /**
         * Resets the PID state (integral and derivative). Recommended after changing gains or limits.
         */
        //% blockId=pidReset
        //% block="reset $pid"
        //% weight=80
        //% blockGap=8
        //% group=PID
        reset() {
            this.I = 0;
            this.D = 0;
        }

        /**
         * Sets the PID gains.
         * @param kp proportional gain, eg: 1
         * @param ki integral gain, eg: 0
         * @param kd derivative gain, eg: 0
         * @param b setpoint weight, eg: 0.9
         */
        //% blockId=pidSetGains
        //% block="set $pid|gains kp $kp|ki $ki|kd $kd"
        //% weight=100
        //% blockGap=8
        //% group=PID
        //% inlineInputMode=inline
        //% kp.defl=1
        setGains(kp: number, ki: number, kd: number, b: number = 1) {
            kp = Math.max(0, kp);
            ki = Math.max(0, ki);
            kd = Math.max(0, kd);
            b = Math.clamp(0, 1, b);

            // Bumpless parameter changes
            this.I += this.kp * (this.b * this.ysp - this.y) - kp * (b * this.ysp - this.y);

            // update variables
            this.kp = kp;
            this.ki = ki;
            this.kd = kd;
            this.b = b;
        }

        /**
         * Sets the control saturation values.
         * @param low lowest control value, eg: -100
         * @param high highest control value, eg: 100
         */
        //% blockId=pidSetSaturation
        //% block="set $pid|control saturation from $low|to $high"
        //% weight=90
        //% blockGap=8
        //% group=PID
        //% low.defl=-100
        //% high.defl=100
        setControlSaturation(low: number, high: number) {
            this.ulow = low;
            this.uhigh = high;
        }

        /**
         * Sets the derivative filter gain.
         * @param N the filter gain, eg: 10
         */
        //% blockId=pidSetDerivativeFilter
        //% block="set $pid|derivative filter $N"
        //% weight=85
        //% blockGap=8
        //% group=PID
        //% N.defl=10
        //% N.min=2 N.max=20
        setDerivativeFilter(N: number) {
            this.N = Math.clamp(2, 20, N);
        }

        /**
         * Updates the desired setpoint.
         * @param ysp desired setpoint, eg: 0
         */
        //% blockId=pidSetPoint
        //% block="set $pid|point to $ysp"
        //% weight=95
        //% blockGap=8
        //% group=PID
        setPoint(ysp: number) {
            this.ysp = ysp;
        }

        /**
         * Computes the output based on the system state.
         * @param timestep elapsed time in milliseconds, eg: 20
         * @param y current state value, eg: 0
         */
        //% blockId=pidCompute
        //% block="$pid|compute for timestep $timestep|(ms) at state $y"
        //% weight=70
        //% group=PID
        //% timestep.defl=20
        compute(timestep: number, y: number): number {
            const h = timestep / 1000.0;
            const K = this.kp;
            const e = this.ysp - y;

            if (this.log) {
                this.log("y", y);
                this.log("e", e);
            }

            // compute proportional part
            const P = K * (this.b * this.ysp - y);
            if (this.log) this.log("P", P);

            // update derivative part if any
            if (this.kd) {
                const Td = this.kd / K;
                const ad = (2 * Td - this.N * h) / (2 * Td + this.N * h);
                const bd = 2 * K * this.N * Td / (2 * Td + this.N * h);
                this.D = ad * this.D - bd * (y - this.y);
                if (this.log) this.log("D", this.D);
            }

            // compute temporary output
            const v = P + this.I + this.D;
            if (this.log) this.log("v", v);

            // actuator saturation
            const u = this.ulow < this.uhigh ? Math.clamp(this.ulow, this.uhigh, v) : v;
            if (this.log) this.log("u", u);

            // anti-windup
            if (this.ki) {
                const Ti = K / this.ki;
                const Tt = this.kt * h / Ti;
                const bi = this.ki * h;
                const br = h / Tt;
                this.I += bi * (this.ysp - y) + br * (u - v);
                if (this.log) this.log("I", this.I);
            }

            // update old process output
            this.y = y;
            this.u = u;

            // send output to acturator
            return this.u;
        }
    }

    //% fixedInstance
    export const pid1 = new PIDController();

    //% fixedInstance
    export const pid2 = new PIDController();

    //% fixedInstance
    export const pid3 = new PIDController();

    //% fixedInstance
    export const pid4 = new PIDController();
}
