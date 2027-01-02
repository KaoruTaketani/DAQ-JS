export interface ChannelEvent {
    tofInNanoseconds: number
    coordinateInPixels: number
    pulseHeight: number
    channel: number
}

export interface PairedEvent {
    xTOFInNanoseconds: number
    xCoordinateInPixels: number
    xPulseHeight: number
    yTOFInNanoseconds: number
    yCoordinateInPixels: number
    yPulseHeight: number
}

export interface NeutronEvent {
    tofInNanoseconds: number
    xCoordinateInPixels: number
    yCoordinateInPixels: number,
    pulseheight: number
}

export interface LineOptions {
    color?: string
    lineStyle?: string
}

// one row of legend(), described like the plotted object it stands for
export interface LegendEntry {
    label: string
    // 'o' as scatter.js, or 'none' (default)
    marker?: string
    // '-' (default), '--', ':', '-.' or 'none' as LineOptions.lineStyle
    lineStyle?: string
    // default 'black'
    color?: string
}

export interface LegendOptions {
    // 'northeast' (default), 'northwest', 'southeast' or 'southwest' as MATLAB legend Location
    location?: string
    // 'on' (default) draws a white box with a black edge, 'off' draws none
    box?: string
    // in viewBox units, default 14
    fontSize?: number
}

export interface TextOptions {
    // default 'black'
    color?: string
    // in viewBox units, default 14
    fontSize?: number
    // 'left' (default) puts the left edge of the text on x
    horizontalAlignment?: 'left' | 'center' | 'right'
    // 'middle' (default), 'top' puts the top edge of the text on y
    verticalAlignment?: 'top' | 'middle' | 'bottom'
    // 'data' (default), or 'normalized' from (0, 0) lower left to (1, 1) upper right of the axes
    units?: 'data' | 'normalized'
}

export interface Image {
    data: Uint8Array
    width: number
    height: number
}

export interface NDArray {
    shape: number[]
    data: TypedArray
}

export interface Uint16NDArray {
    shape: number[]
    data: Uint16Array
}

export interface Uint32NDArray {
    shape: number[]
    data: Uint32Array
}

export interface Float64NDArray {
    shape: number[]
    data: Float64Array
}

export interface Waveform {
    t0: number // in ms 
    dt: number // in ms
    Y: Float64Array
}

export interface Axes {
    xLim: number[]
    yLim: number[]
    zLim?: number[]
    xTick: number[]
    yTick: number[]
    xTickLabel: string[]
    yTickLabel: string[]
    tickLength?: number
    viewBox?: number[]
    position?: number[]
    xTickLabelGapOffset?: number
    yTickLabelGapOffset?: number
    xLabelGapOffset?: number
    yLabelGapOffset?: number
    xScale?: string
    yScale?: string
    zScale?: string
    yDir?: string
}

export interface MotorSetting {
    device: string
    channel: string
    origin: number
    pulsePerUnit: number
    unit: string
}

