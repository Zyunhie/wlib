"use client"

import * as React from "react"
import * as Recharts from "recharts"
import { cn } from "@/lib/utils"

/* =======================
   TYPES (ANTI ERROR TS)
======================= */

type ThemeConfig = {
  light?: string
  dark?: string
}

type ChartItemConfig = {
  label?: string
  icon?: React.ComponentType<any>
  color?: string
  theme?: ThemeConfig
}

type ChartConfig = Record<string, ChartItemConfig>

type RechartsPayloadItem = {
  name?: string
  value?: number | string
  color?: string
  dataKey?: string
  payload?: Record<string, any>
}

type ChartTooltipProps = {
  active?: boolean
  payload?: RechartsPayloadItem[]
  label?: string
  className?: string
  indicator?: "dot" | "line" | "dashed"
  hideLabel?: boolean
  hideIndicator?: boolean
  labelClassName?: string
  formatter?: (...args: any[]) => React.ReactNode
  labelFormatter?: (label: any, payload: any[]) => React.ReactNode
  color?: string
  nameKey?: string
  labelKey?: string
}

type ChartLegendProps = {
  payload?: RechartsPayloadItem[]
  className?: string
  hideIcon?: boolean
  verticalAlign?: "top" | "bottom"
  nameKey?: string
}

/* =======================
   CONTEXT
======================= */

const THEMES = {
  light: "",
  dark: ".dark",
} as const

const ChartContext = React.createContext<{ config: ChartConfig } | null>(null)

function useChart() {
  const ctx = React.useContext(ChartContext)
  if (!ctx) throw new Error("useChart must be used within ChartContainer")
  return ctx
}

/* =======================
   CONTAINER
======================= */

const ChartContainer = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    config: ChartConfig
    id?: string
  }
>(({ className, children, config, id, ...props }, ref) => {
  const uid = React.useId()
  const chartId = `chart-${id || uid.replace(/:/g, "")}`

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        ref={ref}
        data-chart={chartId}
        className={cn(
          "flex aspect-video justify-center text-xs [&_.recharts-layer]:outline-none",
          className
        )}
        {...props}
      >
        <ChartStyle id={chartId} config={config} />
        <Recharts.ResponsiveContainer>
          {children}
        </Recharts.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  )
})
ChartContainer.displayName = "ChartContainer"

/* =======================
   STYLE
======================= */

function ChartStyle({ id, config }: { id: string; config: ChartConfig }) {
  const entries = Object.entries(config)

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: Object.entries(THEMES)
          .map(
            ([theme, prefix]) => `
${prefix} [data-chart=${id}] {
${entries
  .map(([key, item]) => {
    const color = item.theme?.[theme as keyof ThemeConfig] ?? item.color
    return color ? `--color-${key}: ${color};` : ""
  })
  .join("\n")}
}
`
          )
          .join("\n"),
      }}
    />
  )
}

/* =======================
   TOOLTIP
======================= */

const ChartTooltip = Recharts.Tooltip

const ChartTooltipContent = React.forwardRef<
  HTMLDivElement,
  ChartTooltipProps
>(
  (
    {
      active,
      payload,
      className,
      indicator = "dot",
      hideLabel,
      hideIndicator,
      label,
      labelFormatter,
      labelClassName,
      formatter,
      color,
      nameKey,
      labelKey,
    },
    ref
  ) => {
    const { config } = useChart()

    if (!active || !payload?.length) return null

    const renderLabel = () => {
      if (hideLabel) return null
      const item = payload[0]
      const key = labelKey || item.dataKey || item.name || ""
      const cfg = config[key]
      const text = cfg?.label || label

      if (!text) return null
      return (
        <div className={cn("font-medium", labelClassName)}>
          {labelFormatter ? labelFormatter(text, payload) : text}
        </div>
      )
    }

    return (
      <div
        ref={ref}
        className={cn(
          "rounded-lg border bg-background px-2.5 py-1.5 text-xs shadow-xl",
          className
        )}
      >
        {renderLabel()}
        <div className="grid gap-1.5">
          {payload.map((item, i) => {
            const key = nameKey || item.dataKey || item.name || ""
            const cfg = config[key]
            const indicatorColor = color || item.color

            return (
              <div key={i} className="flex items-center gap-2">
                {!hideIndicator && (
                  <span
                    className={cn(
                      "inline-block rounded-sm",
                      indicator === "dot" && "h-2.5 w-2.5",
                      indicator === "line" && "h-0.5 w-3",
                      indicator === "dashed" && "h-0.5 w-3 border border-dashed"
                    )}
                    style={{ backgroundColor: indicatorColor }}
                  />
                )}
                <span className="text-muted-foreground">
                  {cfg?.label || item.name}
                </span>
                <span className="ml-auto font-mono">
                  {formatter
                    ? formatter(item.value, item.name, item, i)
                    : item.value}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    )
  }
)
ChartTooltipContent.displayName = "ChartTooltipContent"

/* =======================
   LEGEND
======================= */

const ChartLegend = Recharts.Legend

const ChartLegendContent = React.forwardRef<
  HTMLDivElement,
  ChartLegendProps
>(({ payload, className, hideIcon, verticalAlign = "bottom", nameKey }, ref) => {
  const { config } = useChart()
  if (!payload?.length) return null

  return (
    <div
      ref={ref}
      className={cn(
        "flex justify-center gap-4",
        verticalAlign === "top" ? "pb-3" : "pt-3",
        className
      )}
    >
      {payload.map((item, i) => {
        const key = nameKey || item.dataKey || ""
        const cfg = config[key]

        return (
          <div key={i} className="flex items-center gap-1.5">
            {!hideIcon &&
              (cfg?.icon ? (
                <cfg.icon />
              ) : (
                <span
                  className="h-2 w-2 rounded-sm"
                  style={{ backgroundColor: item.color }}
                />
              ))}
            <span>{cfg?.label}</span>
          </div>
        )
      })}
    </div>
  )
})
ChartLegendContent.displayName = "ChartLegendContent"

/* =======================
   EXPORTS
======================= */

export {
  ChartContainer,
  ChartStyle,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
}
