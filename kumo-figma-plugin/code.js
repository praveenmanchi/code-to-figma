"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));

  // src/generated/theme-data.json
  var theme_data_default = {
    _generated: "2026-12-25T17:32:01.175Z",
    _sources: [
      "packages/kumo/src/styles/theme-kumo.css",
      "node_modules/tailwindcss/theme.css",
      "packages/kumo/src/components/button/button.tsx"
    ],
    tailwind: {
      spacing: {
        baseUnitPx: 4,
        scale: {
          "0": 0,
          "1": 4,
          "2": 8,
          "3": 12,
          "4": 16,
          "5": 20,
          "6": 24,
          "7": 28,
          "8": 32,
          "9": 36,
          "10": 40,
          "11": 44,
          "12": 48,
          "14": 56,
          "16": 64,
          "20": 80,
          "24": 96,
          "28": 112,
          "32": 128,
          "36": 144,
          "40": 160,
          "44": 176,
          "48": 192,
          "52": 208,
          "56": 224,
          "60": 240,
          "64": 256,
          "72": 288,
          "80": 320,
          "96": 384,
          px: 1,
          "0.5": 2,
          "1.5": 6,
          "2.5": 10,
          "3.5": 14,
          "4.5": 18,
          "6.5": 26
        }
      },
      borderRadius: {
        xs: 2,
        sm: 4,
        md: 6,
        lg: 8,
        xl: 12,
        "2xl": 16,
        "3xl": 24,
        "4xl": 32,
        full: 9999,
        none: 0
      },
      fontSize: {
        xs: 12,
        sm: 14,
        base: 16,
        lg: 18,
        xl: 20,
        "2xl": 24,
        "3xl": 30,
        "4xl": 36,
        "5xl": 48,
        "6xl": 60,
        "7xl": 72,
        "8xl": 96,
        "9xl": 128
      },
      fontWeight: {
        thin: 100,
        extralight: 200,
        light: 300,
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
        extrabold: 800,
        black: 900
      },
      shadows: {
        "2xs": {
          layers: []
        },
        xs: {
          layers: [
            {
              offsetX: 0,
              offsetY: 1,
              blur: 2,
              spread: 0,
              opacity: 0.05
            }
          ]
        },
        sm: {
          layers: [
            {
              offsetX: 0,
              offsetY: 1,
              blur: 3,
              spread: 0,
              opacity: 0.1
            },
            {
              offsetX: 0,
              offsetY: 1,
              blur: 2,
              spread: -1,
              opacity: 0.1
            }
          ]
        },
        md: {
          layers: [
            {
              offsetX: 0,
              offsetY: 4,
              blur: 6,
              spread: -1,
              opacity: 0.1
            },
            {
              offsetX: 0,
              offsetY: 2,
              blur: 4,
              spread: -2,
              opacity: 0.1
            }
          ]
        },
        lg: {
          layers: [
            {
              offsetX: 0,
              offsetY: 10,
              blur: 15,
              spread: -3,
              opacity: 0.1
            },
            {
              offsetX: 0,
              offsetY: 4,
              blur: 6,
              spread: -4,
              opacity: 0.1
            }
          ]
        },
        xl: {
          layers: [
            {
              offsetX: 0,
              offsetY: 20,
              blur: 25,
              spread: -5,
              opacity: 0.1
            },
            {
              offsetX: 0,
              offsetY: 8,
              blur: 10,
              spread: -6,
              opacity: 0.1
            }
          ]
        },
        "2xl": {
          layers: [
            {
              offsetX: 0,
              offsetY: 25,
              blur: 50,
              spread: -12,
              opacity: 0.25
            }
          ]
        }
      }
    },
    kumo: {
      fontSize: {
        xs: 12,
        sm: 13,
        base: 14,
        lg: 16
      },
      buttonCompactSize: {
        xs: 14,
        sm: 26,
        base: 36,
        lg: 40
      }
    },
    computed: {
      spacing: {
        xs: 4,
        sm: 6,
        base: 8,
        lg: 12
      },
      borderRadius: {
        xs: 2,
        sm: 4,
        md: 6,
        lg: 8,
        xl: 12,
        full: 9999
      },
      fontSize: {
        xs: 12,
        sm: 13,
        base: 14,
        lg: 16
      },
      fontWeight: {
        normal: 400,
        medium: 500,
        semiBold: 600
      },
      buttonCompactSize: {
        xs: 14,
        sm: 26,
        base: 36,
        lg: 40
      },
      shadows: {
        xs: {
          layers: [
            {
              offsetX: 0,
              offsetY: 1,
              blur: 2,
              spread: 0,
              opacity: 0.05
            }
          ]
        },
        lg: {
          layers: [
            {
              offsetX: 0,
              offsetY: 10,
              blur: 15,
              spread: -3,
              opacity: 0.1
            },
            {
              offsetX: 0,
              offsetY: 4,
              blur: 6,
              spread: -4,
              opacity: 0.1
            }
          ]
        }
      }
    }
  };

  // src/generated/figma-variables.json
  var figma_variables_default = {
    _generated: "2026-12-25T17:32:02.243Z",
    _source: "packages/kumo/scripts/theme-generator/config.ts",
    collectionName: "kumo-colors",
    variables: [
      {
        name: "text-color-kumo-default",
        light: {
          r: 0.09379639128161321,
          g: 0.0937929169201134,
          b: 0.10583165485501497
        },
        dark: {
          r: 0.9605869869200186,
          g: 0.9605869869200189,
          b: 0.9605869869200186
        }
      },
      {
        name: "text-color-kumo-inverse",
        light: {
          r: 0.9605869869200186,
          g: 0.9605869869200189,
          b: 0.9605869869200186
        },
        dark: {
          r: 0.09052740524946687,
          g: 0.09052740524946684,
          b: 0.09052740524946684
        }
      },
      {
        name: "text-color-kumo-strong",
        light: {
          r: 0.039388235,
          g: 0.039388235,
          b: 0.039388235
        },
        dark: {
          r: 0.9802559798510232,
          g: 0.9802559798510234,
          b: 0.9802559798510234
        }
      },
      {
        name: "text-color-kumo-subtle",
        light: {
          r: 0.4515192429625186,
          g: 0.4515192429625185,
          b: 0.4515192429625185
        },
        dark: {
          r: 0.6301632042746146,
          g: 0.6301632042746146,
          b: 0.6301632042746146
        }
      },
      {
        name: "text-color-kumo-inactive",
        light: {
          r: 0.8314444503075207,
          g: 0.8314444503075207,
          b: 0.8314444503075207
        },
        dark: {
          r: 0.32199284689943664,
          g: 0.32199284689943664,
          b: 0.32199284689943664
        }
      },
      {
        name: "text-color-kumo-placeholder",
        light: {
          r: 0.6301632042746146,
          g: 0.6301632042746146,
          b: 0.6301632042746146
        },
        dark: {
          r: 0.4515192429625186,
          g: 0.4515192429625185,
          b: 0.4515192429625185
        }
      },
      {
        name: "text-color-kumo-brand",
        light: {
          r: 0.9647058823529412,
          g: 0.5098039215686274,
          b: 0.12156862745098039
        },
        dark: {
          r: 0.9647058823529412,
          g: 0.5098039215686274,
          b: 0.12156862745098039
        }
      },
      {
        name: "text-color-kumo-link",
        light: {
          r: 0.09978124130972577,
          g: 0.2337700753420387,
          b: 0.7229223936537504
        },
        dark: {
          r: 0.31579936141639986,
          g: 0.6355904430825875,
          b: 1
        }
      },
      {
        name: "text-color-kumo-info",
        light: {
          r: 0.09978124130972577,
          g: 0.2337700753420387,
          b: 0.7229223936537504
        },
        dark: {
          r: 0.31579936141639986,
          g: 0.6355904430825875,
          b: 1
        }
      },
      {
        name: "text-color-kumo-success",
        light: {
          r: 0,
          g: 0.37772786682982995,
          b: 0.2705765754501435
        },
        dark: {
          r: 0.6444914800902435,
          g: 0.9558121960169504,
          b: 0.8133241246315035
        }
      },
      {
        name: "text-color-kumo-danger",
        light: {
          r: 0.756884698659283,
          g: 0,
          b: 0.028754328252106515
        },
        dark: {
          r: 1,
          g: 0.39115271728944656,
          b: 0.40385679519625384
        }
      },
      {
        name: "text-color-kumo-warning",
        light: {
          r: 0.7415898020870921,
          g: 0.39541108171110195,
          b: 0
        },
        dark: {
          r: 1,
          g: 0.5370230865702651,
          b: 0.013840824378320779
        }
      },
      {
        name: "text-color-kumo-badge-orange-subtle",
        light: {
          r: 0.6244982063341543,
          g: 0.17663322575419582,
          b: 0
        },
        dark: {
          r: 1,
          g: 0.8411152214833358,
          b: 0.6568333420848148
        }
      },
      {
        name: "text-color-kumo-badge-teal-subtle",
        light: {
          r: 0,
          g: 0.3731432805063136,
          b: 0.35213466101046037
        },
        dark: {
          r: 0.5870300798449709,
          g: 0.9674542340453657,
          b: 0.8945855397003738
        }
      },
      {
        name: "text-color-kumo-badge-neutral-subtle",
        light: {
          r: 0.14938207763559952,
          g: 0.14938207763559952,
          b: 0.14938207763559952
        },
        dark: {
          r: 0.8981606635856446,
          g: 0.8981606635856447,
          b: 0.8981606635856447
        }
      },
      {
        name: "text-color-kumo-badge-inverted",
        light: {
          r: 1,
          g: 1,
          b: 1
        },
        dark: {
          r: 0,
          g: 0,
          b: 0
        }
      },
      {
        name: "color-kumo-canvas",
        light: {
          r: 0.9835414627692801,
          g: 0.9835414627692801,
          b: 0.9835414627692801
        },
        dark: {
          r: 0.012920000000000001,
          g: 0.012920000000000006,
          b: 0.012920000000000003
        }
      },
      {
        name: "color-kumo-elevated",
        light: {
          r: 0.9736912701043999,
          g: 0.9736912701043999,
          b: 0.9736912701044002
        },
        dark: {
          r: 0.022325760000000007,
          g: 0.022325760000000004,
          b: 0.02232576
        }
      },
      {
        name: "color-kumo-recessed",
        light: {
          r: 0.9475164346977828,
          g: 0.9475164346977828,
          b: 0.9475164346977828
        },
        dark: {
          r: 0.043484193655901664,
          g: 0.04348419365590168,
          b: 0.04348419365590168
        }
      },
      {
        name: "color-kumo-base",
        light: {
          r: 1,
          g: 1,
          b: 1
        },
        dark: {
          r: 0.060163170139478396,
          g: 0.06016317013947841,
          b: 0.06016317013947841
        }
      },
      {
        name: "color-kumo-tint",
        light: {
          r: 0.9605869869200186,
          g: 0.9605869869200189,
          b: 0.9605869869200186
        },
        dark: {
          r: 0.14938207763559952,
          g: 0.14938207763559952,
          b: 0.14938207763559952
        }
      },
      {
        name: "color-kumo-contrast",
        light: {
          r: 0.007934495000000001,
          g: 0.007934495000000005,
          b: 0.007934495000000003
        },
        dark: {
          r: 0.9802559798510232,
          g: 0.9802559798510234,
          b: 0.9802559798510234
        }
      },
      {
        name: "color-kumo-overlay",
        light: {
          r: 0.967134928405912,
          g: 0.9671349284059122,
          b: 0.9671349284059122
        },
        dark: {
          r: 0.14938207763559952,
          g: 0.14938207763559952,
          b: 0.14938207763559952
        }
      },
      {
        name: "color-kumo-control",
        light: {
          r: 1,
          g: 1,
          b: 1
        },
        dark: {
          r: 0.09379639128161321,
          g: 0.0937929169201134,
          b: 0.10583165485501497
        }
      },
      {
        name: "color-kumo-interact",
        light: {
          r: 0.8314444503075207,
          g: 0.8314444503075207,
          b: 0.8314444503075207
        },
        dark: {
          r: 0.25047090154248974,
          g: 0.2504709015424898,
          b: 0.25047090154248974
        }
      },
      {
        name: "color-kumo-fill",
        light: {
          r: 0.8981606635856446,
          g: 0.8981606635856447,
          b: 0.8981606635856447
        },
        dark: {
          r: 0.14938207763559952,
          g: 0.14938207763559952,
          b: 0.14938207763559952
        }
      },
      {
        name: "color-kumo-fill-hover",
        light: {
          r: 0.9540474781011391,
          g: 0.9540474781011391,
          b: 0.9540474781011391
        },
        dark: {
          r: 0.25047090154248974,
          g: 0.2504709015424898,
          b: 0.25047090154248974
        }
      },
      {
        name: "color-kumo-brand",
        light: {
          r: 0.01957769645024361,
          g: 0.4274194999009965,
          b: 0.9999565481610476
        },
        dark: {
          r: 0.01568627450980392,
          g: 0.3686274509803922,
          b: 0.8705882352941177
        }
      },
      {
        name: "color-kumo-brand-hover",
        light: {
          r: 0.07790778346477306,
          g: 0.2791351730602568,
          b: 0.9017744175496137
        },
        dark: {
          r: 0.07790778346477306,
          g: 0.2791351730602568,
          b: 0.9017744175496137
        }
      },
      {
        name: "color-kumo-line",
        light: {
          r: 0.039388235,
          g: 0.039388235,
          b: 0.039388235,
          a: 0.1
        },
        dark: {
          r: 0.19891592084519333,
          g: 0.19891592084519327,
          b: 0.19891592084519327
        }
      },
      {
        name: "color-kumo-hairline",
        light: {
          r: 0.9149893662353354,
          g: 0.9149893662353357,
          b: 0.9149893662353354
        },
        dark: {
          r: 0.14938207763559952,
          g: 0.14938207763559952,
          b: 0.14938207763559952
        }
      },
      {
        name: "color-kumo-focus",
        light: {
          r: 0.043484193655901664,
          g: 0.04348419365590168,
          b: 0.04348419365590168
        },
        dark: {
          r: 0.9149893662353354,
          g: 0.9149893662353357,
          b: 0.9149893662353354
        }
      },
      {
        name: "color-kumo-shadow-edge",
        light: {
          r: 0,
          g: 0,
          b: 0,
          a: 0.12
        },
        dark: {
          r: 0.9999999999999999,
          g: 0.9999999999999999,
          b: 0.9999999999999999,
          a: 0.1
        }
      },
      {
        name: "color-kumo-shadow-drop",
        light: {
          r: 0,
          g: 0,
          b: 0,
          a: 0.08
        },
        dark: {
          r: 0,
          g: 0,
          b: 0,
          a: 0.3
        }
      },
      {
        name: "color-kumo-arrow-edge",
        light: {
          r: 0.039388235,
          g: 0.039388235,
          b: 0.039388235,
          a: 0.1
        },
        dark: {
          r: 0,
          g: 0,
          b: 0,
          a: 0
        }
      },
      {
        name: "color-kumo-arrow-stroke",
        light: {
          r: 0,
          g: 0,
          b: 0,
          a: 0
        },
        dark: {
          r: 0.19891592084519333,
          g: 0.19891592084519327,
          b: 0.19891592084519327
        }
      },
      {
        name: "color-kumo-info-tint",
        light: {
          r: 0.8582600853681006,
          g: 0.9178197385348547,
          b: 0.9972752677707221,
          a: 0.45
        },
        dark: {
          r: 0.11079731695893053,
          g: 0.22406413098102712,
          b: 0.5567703907404176,
          a: 0.22
        }
      },
      {
        name: "color-kumo-info",
        light: {
          r: 0,
          g: 0.6497637763989607,
          b: 0.9571310896116939
        },
        dark: {
          r: 0,
          g: 0.6497637763989607,
          b: 0.9571310896116939
        }
      },
      {
        name: "color-kumo-warning-tint",
        light: {
          r: 0.999565517374655,
          g: 0.9091445963021324,
          b: 0.5787924313094407,
          a: 0.2
        },
        dark: {
          r: 0.3405013168842616,
          g: 0.192161558060458,
          b: 9885638163599723e-19,
          a: 0.37
        }
      },
      {
        name: "color-kumo-warning",
        light: {
          r: 0.9810103430694433,
          g: 0.5365026104621965,
          b: 0
        },
        dark: {
          r: 0.858919305032125,
          g: 0.40768380778115204,
          b: 0.035127833523698436
        }
      },
      {
        name: "color-kumo-danger-tint",
        light: {
          r: 0.9992988514562405,
          g: 0.8856402347075605,
          b: 0.8857022684219854,
          a: 0.42
        },
        dark: {
          r: 0.600304446528565,
          g: 0,
          b: 0.011103643447452481,
          a: 0.17
        }
      },
      {
        name: "color-kumo-danger",
        light: {
          r: 0.9826614278261901,
          g: 0.17179707701925415,
          b: 0.21307019595296767
        },
        dark: {
          r: 0.9064575627106833,
          g: 0,
          b: 0.042214552701643863
        }
      },
      {
        name: "color-kumo-success-tint",
        light: {
          r: 0.8630925906560917,
          g: 0.9873630845034805,
          b: 0.9056572464381026,
          a: 0.57
        },
        dark: {
          r: 0.04787643813651652,
          g: 0.32905309059770305,
          b: 0.16785738011415866,
          a: 0.2
        }
      },
      {
        name: "color-kumo-success",
        light: {
          r: 0,
          g: 0.598938872212957,
          b: 0.39898363858092106
        },
        dark: {
          r: 0,
          g: 0.8325921500462317,
          b: 0.5723413434886497
        }
      },
      {
        name: "color-kumo-banner-info",
        light: {
          r: 0.8582405402290281,
          g: 0.9178275216175156,
          b: 0.9972704878758031,
          a: 0.7
        },
        dark: {
          r: 0.10905592601209585,
          g: 0.2221925684362397,
          b: 0.5575136160014932,
          a: 0.5
        }
      },
      {
        name: "color-kumo-banner-warning",
        light: {
          r: 0.9969827638720264,
          g: 0.9767837354386072,
          b: 0.75972114454888
        },
        dark: {
          r: 0.6510636045019087,
          g: 0.37320938257654646,
          b: 0,
          a: 0.5
        }
      },
      {
        name: "color-kumo-badge-secondary",
        light: {
          r: 0.9540474781011391,
          g: 0.9540474781011391,
          b: 0.9540474781011391
        },
        dark: {
          r: 0.14938207763559952,
          g: 0.14938207763559952,
          b: 0.14938207763559952
        }
      },
      {
        name: "color-kumo-badge-red",
        light: {
          r: 0.9064575627106833,
          g: 0,
          b: 0.042214552701643863
        },
        dark: {
          r: 0.756884698659283,
          g: 0,
          b: 0.028754328252106515
        }
      },
      {
        name: "color-kumo-badge-green",
        light: {
          r: 0,
          g: 0.598938872212957,
          b: 0.39898363858092106
        },
        dark: {
          r: 0,
          g: 0.4782195511837985,
          b: 0.33354667766085944
        }
      },
      {
        name: "color-kumo-badge-orange",
        light: {
          r: 1,
          g: 0.6753378581966794,
          b: 0
        },
        dark: {
          r: 1,
          g: 0.6753378581966794,
          b: 0
        }
      },
      {
        name: "color-kumo-badge-purple",
        light: {
          r: 0.5968394295885698,
          g: 0.061729419879784996,
          b: 0.9813577674566168
        },
        dark: {
          r: 0.5099057001310764,
          g: 0,
          b: 0.8572576431948165
        }
      },
      {
        name: "color-kumo-badge-teal",
        light: {
          r: 0.01988381908916249,
          g: 0.5140321134286947,
          b: 0.4709914231398627
        },
        dark: {
          r: 0,
          g: 0.4689987766976848,
          b: 0.4349716084495809
        }
      },
      {
        name: "color-kumo-badge-blue",
        light: {
          r: 0.08361914629188694,
          g: 0.36441712233560086,
          b: 0.9863430408159118
        },
        dark: {
          r: 0.07790778346477306,
          g: 0.2791351730602568,
          b: 0.9017744175496137
        }
      },
      {
        name: "color-kumo-badge-neutral",
        light: {
          r: 0.4515192429625186,
          g: 0.4515192429625185,
          b: 0.4515192429625185
        },
        dark: {
          r: 0.32199284689943664,
          g: 0.32199284689943664,
          b: 0.32199284689943664
        }
      },
      {
        name: "color-kumo-badge-inverted",
        light: {
          r: 0.039388235,
          g: 0.039388235,
          b: 0.039388235
        },
        dark: {
          r: 1,
          g: 1,
          b: 1
        }
      }
    ],
    byName: {
      "text-color-kumo-default": {
        name: "text-color-kumo-default",
        light: {
          r: 0.09379639128161321,
          g: 0.0937929169201134,
          b: 0.10583165485501497
        },
        dark: {
          r: 0.9605869869200186,
          g: 0.9605869869200189,
          b: 0.9605869869200186
        }
      },
      "text-color-kumo-inverse": {
        name: "text-color-kumo-inverse",
        light: {
          r: 0.9605869869200186,
          g: 0.9605869869200189,
          b: 0.9605869869200186
        },
        dark: {
          r: 0.09052740524946687,
          g: 0.09052740524946684,
          b: 0.09052740524946684
        }
      },
      "text-color-kumo-strong": {
        name: "text-color-kumo-strong",
        light: {
          r: 0.039388235,
          g: 0.039388235,
          b: 0.039388235
        },
        dark: {
          r: 0.9802559798510232,
          g: 0.9802559798510234,
          b: 0.9802559798510234
        }
      },
      "text-color-kumo-subtle": {
        name: "text-color-kumo-subtle",
        light: {
          r: 0.4515192429625186,
          g: 0.4515192429625185,
          b: 0.4515192429625185
        },
        dark: {
          r: 0.6301632042746146,
          g: 0.6301632042746146,
          b: 0.6301632042746146
        }
      },
      "text-color-kumo-inactive": {
        name: "text-color-kumo-inactive",
        light: {
          r: 0.8314444503075207,
          g: 0.8314444503075207,
          b: 0.8314444503075207
        },
        dark: {
          r: 0.32199284689943664,
          g: 0.32199284689943664,
          b: 0.32199284689943664
        }
      },
      "text-color-kumo-placeholder": {
        name: "text-color-kumo-placeholder",
        light: {
          r: 0.6301632042746146,
          g: 0.6301632042746146,
          b: 0.6301632042746146
        },
        dark: {
          r: 0.4515192429625186,
          g: 0.4515192429625185,
          b: 0.4515192429625185
        }
      },
      "text-color-kumo-brand": {
        name: "text-color-kumo-brand",
        light: {
          r: 0.9647058823529412,
          g: 0.5098039215686274,
          b: 0.12156862745098039
        },
        dark: {
          r: 0.9647058823529412,
          g: 0.5098039215686274,
          b: 0.12156862745098039
        }
      },
      "text-color-kumo-link": {
        name: "text-color-kumo-link",
        light: {
          r: 0.09978124130972577,
          g: 0.2337700753420387,
          b: 0.7229223936537504
        },
        dark: {
          r: 0.31579936141639986,
          g: 0.6355904430825875,
          b: 1
        }
      },
      "text-color-kumo-info": {
        name: "text-color-kumo-info",
        light: {
          r: 0.09978124130972577,
          g: 0.2337700753420387,
          b: 0.7229223936537504
        },
        dark: {
          r: 0.31579936141639986,
          g: 0.6355904430825875,
          b: 1
        }
      },
      "text-color-kumo-success": {
        name: "text-color-kumo-success",
        light: {
          r: 0,
          g: 0.37772786682982995,
          b: 0.2705765754501435
        },
        dark: {
          r: 0.6444914800902435,
          g: 0.9558121960169504,
          b: 0.8133241246315035
        }
      },
      "text-color-kumo-danger": {
        name: "text-color-kumo-danger",
        light: {
          r: 0.756884698659283,
          g: 0,
          b: 0.028754328252106515
        },
        dark: {
          r: 1,
          g: 0.39115271728944656,
          b: 0.40385679519625384
        }
      },
      "text-color-kumo-warning": {
        name: "text-color-kumo-warning",
        light: {
          r: 0.7415898020870921,
          g: 0.39541108171110195,
          b: 0
        },
        dark: {
          r: 1,
          g: 0.5370230865702651,
          b: 0.013840824378320779
        }
      },
      "text-color-kumo-badge-orange-subtle": {
        name: "text-color-kumo-badge-orange-subtle",
        light: {
          r: 0.6244982063341543,
          g: 0.17663322575419582,
          b: 0
        },
        dark: {
          r: 1,
          g: 0.8411152214833358,
          b: 0.6568333420848148
        }
      },
      "text-color-kumo-badge-teal-subtle": {
        name: "text-color-kumo-badge-teal-subtle",
        light: {
          r: 0,
          g: 0.3731432805063136,
          b: 0.35213466101046037
        },
        dark: {
          r: 0.5870300798449709,
          g: 0.9674542340453657,
          b: 0.8945855397003738
        }
      },
      "text-color-kumo-badge-neutral-subtle": {
        name: "text-color-kumo-badge-neutral-subtle",
        light: {
          r: 0.14938207763559952,
          g: 0.14938207763559952,
          b: 0.14938207763559952
        },
        dark: {
          r: 0.8981606635856446,
          g: 0.8981606635856447,
          b: 0.8981606635856447
        }
      },
      "text-color-kumo-badge-inverted": {
        name: "text-color-kumo-badge-inverted",
        light: {
          r: 1,
          g: 1,
          b: 1
        },
        dark: {
          r: 0,
          g: 0,
          b: 0
        }
      },
      "color-kumo-canvas": {
        name: "color-kumo-canvas",
        light: {
          r: 0.9835414627692801,
          g: 0.9835414627692801,
          b: 0.9835414627692801
        },
        dark: {
          r: 0.012920000000000001,
          g: 0.012920000000000006,
          b: 0.012920000000000003
        }
      },
      "color-kumo-elevated": {
        name: "color-kumo-elevated",
        light: {
          r: 0.9736912701043999,
          g: 0.9736912701043999,
          b: 0.9736912701044002
        },
        dark: {
          r: 0.022325760000000007,
          g: 0.022325760000000004,
          b: 0.02232576
        }
      },
      "color-kumo-recessed": {
        name: "color-kumo-recessed",
        light: {
          r: 0.9475164346977828,
          g: 0.9475164346977828,
          b: 0.9475164346977828
        },
        dark: {
          r: 0.043484193655901664,
          g: 0.04348419365590168,
          b: 0.04348419365590168
        }
      },
      "color-kumo-base": {
        name: "color-kumo-base",
        light: {
          r: 1,
          g: 1,
          b: 1
        },
        dark: {
          r: 0.060163170139478396,
          g: 0.06016317013947841,
          b: 0.06016317013947841
        }
      },
      "color-kumo-tint": {
        name: "color-kumo-tint",
        light: {
          r: 0.9605869869200186,
          g: 0.9605869869200189,
          b: 0.9605869869200186
        },
        dark: {
          r: 0.14938207763559952,
          g: 0.14938207763559952,
          b: 0.14938207763559952
        }
      },
      "color-kumo-contrast": {
        name: "color-kumo-contrast",
        light: {
          r: 0.007934495000000001,
          g: 0.007934495000000005,
          b: 0.007934495000000003
        },
        dark: {
          r: 0.9802559798510232,
          g: 0.9802559798510234,
          b: 0.9802559798510234
        }
      },
      "color-kumo-overlay": {
        name: "color-kumo-overlay",
        light: {
          r: 0.967134928405912,
          g: 0.9671349284059122,
          b: 0.9671349284059122
        },
        dark: {
          r: 0.14938207763559952,
          g: 0.14938207763559952,
          b: 0.14938207763559952
        }
      },
      "color-kumo-control": {
        name: "color-kumo-control",
        light: {
          r: 1,
          g: 1,
          b: 1
        },
        dark: {
          r: 0.09379639128161321,
          g: 0.0937929169201134,
          b: 0.10583165485501497
        }
      },
      "color-kumo-interact": {
        name: "color-kumo-interact",
        light: {
          r: 0.8314444503075207,
          g: 0.8314444503075207,
          b: 0.8314444503075207
        },
        dark: {
          r: 0.25047090154248974,
          g: 0.2504709015424898,
          b: 0.25047090154248974
        }
      },
      "color-kumo-fill": {
        name: "color-kumo-fill",
        light: {
          r: 0.8981606635856446,
          g: 0.8981606635856447,
          b: 0.8981606635856447
        },
        dark: {
          r: 0.14938207763559952,
          g: 0.14938207763559952,
          b: 0.14938207763559952
        }
      },
      "color-kumo-fill-hover": {
        name: "color-kumo-fill-hover",
        light: {
          r: 0.9540474781011391,
          g: 0.9540474781011391,
          b: 0.9540474781011391
        },
        dark: {
          r: 0.25047090154248974,
          g: 0.2504709015424898,
          b: 0.25047090154248974
        }
      },
      "color-kumo-brand": {
        name: "color-kumo-brand",
        light: {
          r: 0.01957769645024361,
          g: 0.4274194999009965,
          b: 0.9999565481610476
        },
        dark: {
          r: 0.01568627450980392,
          g: 0.3686274509803922,
          b: 0.8705882352941177
        }
      },
      "color-kumo-brand-hover": {
        name: "color-kumo-brand-hover",
        light: {
          r: 0.07790778346477306,
          g: 0.2791351730602568,
          b: 0.9017744175496137
        },
        dark: {
          r: 0.07790778346477306,
          g: 0.2791351730602568,
          b: 0.9017744175496137
        }
      },
      "color-kumo-line": {
        name: "color-kumo-line",
        light: {
          r: 0.039388235,
          g: 0.039388235,
          b: 0.039388235,
          a: 0.1
        },
        dark: {
          r: 0.19891592084519333,
          g: 0.19891592084519327,
          b: 0.19891592084519327
        }
      },
      "color-kumo-hairline": {
        name: "color-kumo-hairline",
        light: {
          r: 0.9149893662353354,
          g: 0.9149893662353357,
          b: 0.9149893662353354
        },
        dark: {
          r: 0.14938207763559952,
          g: 0.14938207763559952,
          b: 0.14938207763559952
        }
      },
      "color-kumo-focus": {
        name: "color-kumo-focus",
        light: {
          r: 0.043484193655901664,
          g: 0.04348419365590168,
          b: 0.04348419365590168
        },
        dark: {
          r: 0.9149893662353354,
          g: 0.9149893662353357,
          b: 0.9149893662353354
        }
      },
      "color-kumo-shadow-edge": {
        name: "color-kumo-shadow-edge",
        light: {
          r: 0,
          g: 0,
          b: 0,
          a: 0.12
        },
        dark: {
          r: 0.9999999999999999,
          g: 0.9999999999999999,
          b: 0.9999999999999999,
          a: 0.1
        }
      },
      "color-kumo-shadow-drop": {
        name: "color-kumo-shadow-drop",
        light: {
          r: 0,
          g: 0,
          b: 0,
          a: 0.08
        },
        dark: {
          r: 0,
          g: 0,
          b: 0,
          a: 0.3
        }
      },
      "color-kumo-arrow-edge": {
        name: "color-kumo-arrow-edge",
        light: {
          r: 0.039388235,
          g: 0.039388235,
          b: 0.039388235,
          a: 0.1
        },
        dark: {
          r: 0,
          g: 0,
          b: 0,
          a: 0
        }
      },
      "color-kumo-arrow-stroke": {
        name: "color-kumo-arrow-stroke",
        light: {
          r: 0,
          g: 0,
          b: 0,
          a: 0
        },
        dark: {
          r: 0.19891592084519333,
          g: 0.19891592084519327,
          b: 0.19891592084519327
        }
      },
      "color-kumo-info-tint": {
        name: "color-kumo-info-tint",
        light: {
          r: 0.8582600853681006,
          g: 0.9178197385348547,
          b: 0.9972752677707221,
          a: 0.45
        },
        dark: {
          r: 0.11079731695893053,
          g: 0.22406413098102712,
          b: 0.5567703907404176,
          a: 0.22
        }
      },
      "color-kumo-info": {
        name: "color-kumo-info",
        light: {
          r: 0,
          g: 0.6497637763989607,
          b: 0.9571310896116939
        },
        dark: {
          r: 0,
          g: 0.6497637763989607,
          b: 0.9571310896116939
        }
      },
      "color-kumo-warning-tint": {
        name: "color-kumo-warning-tint",
        light: {
          r: 0.999565517374655,
          g: 0.9091445963021324,
          b: 0.5787924313094407,
          a: 0.2
        },
        dark: {
          r: 0.3405013168842616,
          g: 0.192161558060458,
          b: 9885638163599723e-19,
          a: 0.37
        }
      },
      "color-kumo-warning": {
        name: "color-kumo-warning",
        light: {
          r: 0.9810103430694433,
          g: 0.5365026104621965,
          b: 0
        },
        dark: {
          r: 0.858919305032125,
          g: 0.40768380778115204,
          b: 0.035127833523698436
        }
      },
      "color-kumo-danger-tint": {
        name: "color-kumo-danger-tint",
        light: {
          r: 0.9992988514562405,
          g: 0.8856402347075605,
          b: 0.8857022684219854,
          a: 0.42
        },
        dark: {
          r: 0.600304446528565,
          g: 0,
          b: 0.011103643447452481,
          a: 0.17
        }
      },
      "color-kumo-danger": {
        name: "color-kumo-danger",
        light: {
          r: 0.9826614278261901,
          g: 0.17179707701925415,
          b: 0.21307019595296767
        },
        dark: {
          r: 0.9064575627106833,
          g: 0,
          b: 0.042214552701643863
        }
      },
      "color-kumo-success-tint": {
        name: "color-kumo-success-tint",
        light: {
          r: 0.8630925906560917,
          g: 0.9873630845034805,
          b: 0.9056572464381026,
          a: 0.57
        },
        dark: {
          r: 0.04787643813651652,
          g: 0.32905309059770305,
          b: 0.16785738011415866,
          a: 0.2
        }
      },
      "color-kumo-success": {
        name: "color-kumo-success",
        light: {
          r: 0,
          g: 0.598938872212957,
          b: 0.39898363858092106
        },
        dark: {
          r: 0,
          g: 0.8325921500462317,
          b: 0.5723413434886497
        }
      },
      "color-kumo-banner-info": {
        name: "color-kumo-banner-info",
        light: {
          r: 0.8582405402290281,
          g: 0.9178275216175156,
          b: 0.9972704878758031,
          a: 0.7
        },
        dark: {
          r: 0.10905592601209585,
          g: 0.2221925684362397,
          b: 0.5575136160014932,
          a: 0.5
        }
      },
      "color-kumo-banner-warning": {
        name: "color-kumo-banner-warning",
        light: {
          r: 0.9969827638720264,
          g: 0.9767837354386072,
          b: 0.75972114454888
        },
        dark: {
          r: 0.6510636045019087,
          g: 0.37320938257654646,
          b: 0,
          a: 0.5
        }
      },
      "color-kumo-badge-secondary": {
        name: "color-kumo-badge-secondary",
        light: {
          r: 0.9540474781011391,
          g: 0.9540474781011391,
          b: 0.9540474781011391
        },
        dark: {
          r: 0.14938207763559952,
          g: 0.14938207763559952,
          b: 0.14938207763559952
        }
      },
      "color-kumo-badge-red": {
        name: "color-kumo-badge-red",
        light: {
          r: 0.9064575627106833,
          g: 0,
          b: 0.042214552701643863
        },
        dark: {
          r: 0.756884698659283,
          g: 0,
          b: 0.028754328252106515
        }
      },
      "color-kumo-badge-green": {
        name: "color-kumo-badge-green",
        light: {
          r: 0,
          g: 0.598938872212957,
          b: 0.39898363858092106
        },
        dark: {
          r: 0,
          g: 0.4782195511837985,
          b: 0.33354667766085944
        }
      },
      "color-kumo-badge-orange": {
        name: "color-kumo-badge-orange",
        light: {
          r: 1,
          g: 0.6753378581966794,
          b: 0
        },
        dark: {
          r: 1,
          g: 0.6753378581966794,
          b: 0
        }
      },
      "color-kumo-badge-purple": {
        name: "color-kumo-badge-purple",
        light: {
          r: 0.5968394295885698,
          g: 0.061729419879784996,
          b: 0.9813577674566168
        },
        dark: {
          r: 0.5099057001310764,
          g: 0,
          b: 0.8572576431948165
        }
      },
      "color-kumo-badge-teal": {
        name: "color-kumo-badge-teal",
        light: {
          r: 0.01988381908916249,
          g: 0.5140321134286947,
          b: 0.4709914231398627
        },
        dark: {
          r: 0,
          g: 0.4689987766976848,
          b: 0.4349716084495809
        }
      },
      "color-kumo-badge-blue": {
        name: "color-kumo-badge-blue",
        light: {
          r: 0.08361914629188694,
          g: 0.36441712233560086,
          b: 0.9863430408159118
        },
        dark: {
          r: 0.07790778346477306,
          g: 0.2791351730602568,
          b: 0.9017744175496137
        }
      },
      "color-kumo-badge-neutral": {
        name: "color-kumo-badge-neutral",
        light: {
          r: 0.4515192429625186,
          g: 0.4515192429625185,
          b: 0.4515192429625185
        },
        dark: {
          r: 0.32199284689943664,
          g: 0.32199284689943664,
          b: 0.32199284689943664
        }
      },
      "color-kumo-badge-inverted": {
        name: "color-kumo-badge-inverted",
        light: {
          r: 0.039388235,
          g: 0.039388235,
          b: 0.039388235
        },
        dark: {
          r: 1,
          g: 1,
          b: 1
        }
      }
    }
  };

  // src/generators/shared.ts
  var VAR_NAMES = {
    // Text colors
    text: {
      default: "text-color-kumo-default",
      inverse: "text-color-kumo-inverse",
      strong: "text-color-kumo-strong",
      subtle: "text-color-kumo-subtle",
      inactive: "text-color-kumo-inactive",
      brand: "text-color-kumo-brand",
      link: "text-color-kumo-link",
      success: "text-color-kumo-success",
      danger: "text-color-kumo-danger",
      warning: "text-color-kumo-warning",
      // Legacy aliases (for gradual migration)
      surface: "text-color-kumo-default",
      muted: "text-color-kumo-subtle",
      label: "text-color-kumo-strong",
      error: "text-color-kumo-danger",
      disabled: "text-color-kumo-inactive"
    },
    // Background/fill colors
    color: {
      base: "color-kumo-base",
      elevated: "color-kumo-elevated",
      recessed: "color-kumo-recessed",
      overlay: "color-kumo-overlay",
      contrast: "color-kumo-contrast",
      control: "color-kumo-control",
      tint: "color-kumo-tint",
      interact: "color-kumo-interact",
      fill: "color-kumo-fill",
      fillHover: "color-kumo-fill-hover",
      brand: "color-kumo-brand",
      brandHover: "color-kumo-brand-hover",
      line: "color-kumo-line",
      ring: "color-kumo-hairline",
      arrowEdge: "color-kumo-arrow-edge",
      arrowStroke: "color-kumo-arrow-stroke",
      info: "color-kumo-info",
      infoTint: "color-kumo-info-tint",
      warning: "color-kumo-warning",
      warningTint: "color-kumo-warning-tint",
      danger: "color-kumo-danger",
      dangerTint: "color-kumo-danger-tint",
      success: "color-kumo-success",
      successTint: "color-kumo-success-tint",
      // Legacy aliases (for gradual migration from old naming convention)
      // Old: "color-{name}" → New: "color-kumo-{name}"
      surface: "color-kumo-base",
      surfaceInverse: "color-kumo-contrast",
      secondary: "color-kumo-control",
      primary: "color-kumo-brand",
      border: "color-kumo-line",
      active: "color-kumo-brand",
      hover: "color-kumo-interact",
      error: "color-kumo-danger",
      accent: "color-kumo-tint"
    }
  };
  var SPACING = {
    /** Extra small gap between elements */
    xs: theme_data_default.computed.spacing.xs,
    /** Small gap between elements */
    sm: theme_data_default.computed.spacing.sm,
    /** Base gap between elements */
    base: theme_data_default.computed.spacing.base,
    /** Large gap between elements */
    lg: theme_data_default.computed.spacing.lg
  };
  var BORDER_RADIUS = {
    /** Extra small radius - matches --radius-xs in Tailwind v4 theme.css */
    xs: theme_data_default.computed.borderRadius.xs,
    /** Small radius - matches --radius-sm in Tailwind v4 theme.css */
    sm: theme_data_default.computed.borderRadius.sm,
    /** Medium radius - matches --radius-md in Tailwind v4 theme.css */
    md: theme_data_default.computed.borderRadius.md,
    /** Large radius - matches --radius-lg in Tailwind v4 theme.css */
    lg: theme_data_default.computed.borderRadius.lg,
    /** Extra large radius - matches --radius-xl in Tailwind v4 theme.css */
    xl: theme_data_default.computed.borderRadius.xl,
    /** Full rounded (9999px) */
    full: theme_data_default.computed.borderRadius.full
  };
  var FONT_SIZE = {
    /** Extra small - matches --text-xs in theme-kumo.css */
    xs: theme_data_default.computed.fontSize.xs,
    /** Small - matches --text-sm in theme-kumo.css (Kumo override) */
    sm: theme_data_default.computed.fontSize.sm,
    /** Base - matches --text-base in theme-kumo.css (Kumo override) */
    base: theme_data_default.computed.fontSize.base,
    /** Large - matches --text-lg in theme-kumo.css (Kumo override) */
    lg: theme_data_default.computed.fontSize.lg
  };
  var SECTION_LAYOUT = {
    /** X position for section start (mutable - updated after icon generation) */
    startX: 100,
    /** Y position for section start */
    startY: 100,
    /** Gap between light/dark mode sections */
    modeGap: 50
  };
  var OPACITY = {
    /** Opacity for disabled state */
    disabled: 0.5,
    /** Opacity for backdrop/overlay */
    backdrop: 0.8,
    /** Opacity for shortcut/secondary text (e.g., dropdown shortcuts) */
    shortcut: 0.6
  };
  var COLORS = {
    /** Placeholder/fallback gray (0.5) - used for icon placeholders, fallback strokes */
    placeholder: { r: 0.5, g: 0.5, b: 0.5 },
    /** Fallback white (1.0) - used for backgrounds, container fills */
    fallbackWhite: { r: 1, g: 1, b: 1 },
    /** Spinner stroke color (0.4) - used for loader animations, muted text */
    spinnerStroke: { r: 0.4, g: 0.4, b: 0.4 },
    /** Border/stroke gray (0.8) - used for borders when variable binding fails */
    borderGray: { r: 0.8, g: 0.8, b: 0.8 },
    /** Light gray background (0.95) - used for icon library example frames */
    lightGrayBg: { r: 0.95, g: 0.95, b: 0.95 },
    /** Skeleton/track gray (0.9) - used for skeleton loaders, meter tracks */
    skeletonGray: { r: 0.9, g: 0.9, b: 0.9 },
    /** Fallback primary blue - used for meter indicator when variable unavailable */
    fallbackPrimary: { r: 0, g: 0.5, b: 1 }
  };
  var DASH_PATTERN = {
    /** Standard dash pattern for dashed borders (4px dash, 4px gap) */
    standard: [4, 4]
  };
  var SECTION_PADDING = 48;
  var SECTION_GAP = 80;
  var SECTION_TITLE = {
    /** Font size for section titles */
    fontSize: 24,
    /** Font weight for section titles (Semi Bold) */
    fontWeight: 600,
    /** Gap between title and content below */
    gap: 16,
    /** Height of the title area (fontSize + gap) - used for content offset */
    height: 40
    // 24px font + 16px gap
  };
  function getShadowLayer(shadowDef, fallback) {
    if ((shadowDef == null ? void 0 : shadowDef.layers) && shadowDef.layers.length > 0) {
      return shadowDef.layers[0];
    }
    return fallback;
  }
  var _a, _b, _c;
  var SHADOWS = {
    /** Extra small shadow - minimal elevation
     *  Used for: Surface, MenuBar, subtle elevation
     *  Matches Tailwind: shadow-xs
     *  Generated from theme-data.json
     */
    xs: getShadowLayer(theme_data_default.tailwind.shadows.xs, {
      offsetX: 0,
      offsetY: 1,
      blur: 2,
      spread: 0,
      opacity: 0.05
    }),
    /** Small shadow - two layers
     *  Used for: Tabs indicator, subtle elevation
     *  Matches Tailwind: shadow-sm
     *  Generated from theme-data.json (first layer)
     */
    sm: getShadowLayer(theme_data_default.tailwind.shadows.sm, {
      offsetX: 0,
      offsetY: 1,
      blur: 3,
      spread: 0,
      opacity: 0.1
    }),
    /** Large shadow - high elevation with two layers
     *  Used for: Toast, popups, floating elements
     *  Matches Tailwind: shadow-lg
     *  Generated from theme-data.json
     */
    lg: {
      primary: getShadowLayer(theme_data_default.tailwind.shadows.lg, {
        offsetX: 0,
        offsetY: 10,
        blur: 15,
        spread: -3,
        opacity: 0.1
      }),
      secondary: (_c = (_b = (_a = theme_data_default.tailwind.shadows.lg) == null ? void 0 : _a.layers) == null ? void 0 : _b[1]) != null ? _c : {
        offsetX: 0,
        offsetY: 4,
        blur: 6,
        spread: -4,
        opacity: 0.1
      }
    },
    /** Dialog shadow - Figma-specific exception (no CSS token backing).
     *  This is intentionally hardcoded for Figma rendering optimization.
     *  The Dialog React component uses a different shadow approach.
     *  Format: 0 8px 32px rgb(0 0 0 / 0.16)
     *  NOTE: This is NOT derived from Tailwind - it's a Figma-specific design choice.
     */
    dialog: {
      offsetX: 0,
      offsetY: 8,
      blur: 32,
      spread: 0,
      opacity: 0.16
    },
    /** @deprecated Use SHADOWS.xs instead - same values */
    subtle: getShadowLayer(theme_data_default.tailwind.shadows.xs, {
      offsetX: 0,
      offsetY: 1,
      blur: 2,
      spread: 0,
      opacity: 0.05
    })
  };
  var GRID_LAYOUT = {
    /** Vertical gap between component rows (common: 24-80px depending on component density) */
    rowGap: {
      /** Compact spacing for dense components (e.g., tabs, menubar, clipboard-text) */
      compact: 24,
      /** Medium spacing for standard components (e.g., badge, breadcrumbs, empty, meter) */
      medium: 40,
      /** Standard spacing for most components (e.g., banner, checkbox, switch, pagination) */
      standard: 48,
      /** Spacious layout for large components (e.g., refresh-button, code-block) */
      spacious: 60,
      /** Extra spacious for complex components (e.g., button, link-button) */
      extraSpacious: 80
    },
    /** Width of label column for variant labels (common: 100-280px depending on label length) */
    labelColumnWidth: {
      /** Minimal width for short labels (e.g., surface, loader) */
      minimal: 100,
      /** Compact width for standard labels (e.g., collapsible, dialog) */
      compact: 120,
      /** Small width for slightly longer labels (e.g., clipboard-text, refresh-button) */
      small: 140,
      /** Standard width for typical labels (e.g., code, banner, menubar, tabs, text, layer-card) */
      standard: 160,
      /** Medium width for longer labels (e.g., badge, breadcrumbs, empty, meter, pagination, checkbox, dropdown, date-range-picker, select, combobox) */
      medium: 180,
      /** Wide for complex labels (e.g., input, input-area) */
      wide: 200,
      /** Wider for very long labels (e.g., button, link-button, sensitive-input) */
      wider: 220,
      /** Widest for exceptionally long labels (e.g., switch with multiple properties) */
      widest: 280
    },
    /** Height of header row for column headers (typically 24px) */
    headerRowHeight: 24,
    /** Label vertical centering offsets by size */
    labelVerticalOffset: {
      /** Small offset for compact components (badge, loader) */
      sm: 4,
      /** Medium offset for standard components (input, checkbox) */
      md: 8,
      /** Medium-large offset for breadcrumbs, pagination, refresh-button */
      mdLg: 10,
      /** Large offset for larger components (button, dialog) */
      lg: 12,
      /** Extra large offset for tall components (empty) */
      xl: 20
    },
    /** Horizontal gap between components in a row */
    componentGapX: {
      /** Compact horizontal gap (e.g., loader) */
      compact: 16,
      /** Standard horizontal gap (e.g., dropdown, button) */
      standard: 24
    },
    /** Vertical gap between component groups */
    componentGapY: {
      /** Compact vertical gap */
      compact: 24,
      /** Standard vertical gap (e.g., dropdown) */
      standard: 40
    }
  };
  var _a2;
  var FALLBACK_VALUES = {
    /** Default font size (text-base from theme-kumo.css) */
    fontSize: theme_data_default.computed.fontSize.base,
    /** Default font weight - generated from Tailwind v4 theme.css */
    fontWeight: {
      /** Normal weight (CSS default) */
      normal: theme_data_default.computed.fontWeight.normal,
      /** Medium weight (commonly used in UI) */
      medium: theme_data_default.computed.fontWeight.medium,
      /** Semi-bold weight (used in headings and emphasis) */
      semiBold: theme_data_default.computed.fontWeight.semiBold
    },
    /** Default padding values - derived from Tailwind spacing scale */
    padding: {
      /** Horizontal padding for inputs/buttons (px-3 = 12px) */
      horizontal: theme_data_default.tailwind.spacing.scale["3"],
      /** Vertical padding for compact components (py-1.5 = 6px) */
      vertical: theme_data_default.tailwind.spacing.scale["1.5"],
      /** Standard padding for content areas (p-4 = 16px) */
      standard: theme_data_default.tailwind.spacing.scale["4"],
      /** Large padding for dialogs and cards (p-6 = 24px) */
      large: theme_data_default.tailwind.spacing.scale["6"]
    },
    /** Default border radius - generated from Tailwind v4 theme.css */
    borderRadius: {
      /** Medium radius (rounded-md) */
      medium: theme_data_default.computed.borderRadius.md,
      /** Large radius (rounded-lg) */
      large: theme_data_default.computed.borderRadius.lg
    },
    /** Default gap between elements - derived from Tailwind spacing scale */
    gap: {
      /** Tight gap (gap-1 = 4px) */
      tight: theme_data_default.tailwind.spacing.scale["1"],
      /** Standard gap (gap-1.5 = 6px) */
      standard: theme_data_default.tailwind.spacing.scale["1.5"],
      /** Medium gap (gap-2 = 8px) */
      medium: theme_data_default.tailwind.spacing.scale["2"],
      /** Large gap for dialogs and cards (gap-4 = 16px) */
      large: theme_data_default.tailwind.spacing.scale["4"]
    },
    /** Default height for inputs/buttons (h-9 = 36px) */
    height: {
      /** Base input/button height (h-9 = 36px) */
      base: theme_data_default.tailwind.spacing.scale["9"]
    },
    /**
     * Button compact sizes (square/circle shapes)
     * Generated from: button.tsx KUMO_BUTTON_VARIANTS.compactSize
     */
    buttonCompactSize: {
      /** Extra small compact button (size-3.5) */
      xs: theme_data_default.computed.buttonCompactSize.xs,
      /** Small compact button (size-6.5) */
      sm: theme_data_default.computed.buttonCompactSize.sm,
      /** Base compact button (size-9) */
      base: theme_data_default.computed.buttonCompactSize.base,
      /** Large compact button (size-10) */
      lg: theme_data_default.computed.buttonCompactSize.lg
    },
    /** Default stroke weight for borders */
    strokeWeight: 1,
    /** Thick stroke weight for emphasis borders (e.g., collapsible content border) */
    strokeWeightThick: 2,
    /** Default icon size - derived from Tailwind spacing scale */
    iconSize: {
      /** Extra small icon (size-3 = 12px) */
      xs: theme_data_default.tailwind.spacing.scale["3"],
      /** Small icon (size-4 = 16px) */
      sm: theme_data_default.tailwind.spacing.scale["4"],
      /** Medium icon (size-4.5 = 18px) */
      medium: (_a2 = theme_data_default.tailwind.spacing.scale["4.5"]) != null ? _a2 : 18,
      /** Base icon (size-5 = 20px) */
      base: theme_data_default.tailwind.spacing.scale["5"],
      /** Large icon (size-12 = 48px) - used for Empty component */
      lg: theme_data_default.tailwind.spacing.scale["12"],
      /** @deprecated Use xs instead */
      small: theme_data_default.tailwind.spacing.scale["3"]
    },
    /**
     * Line height values
     * These are design-specific values for readability
     */
    lineHeight: {
      /** Code block line height (leading-[20px] from code.tsx) */
      code: 20
    }
  };
  function bindFillToVariable(node, variableId) {
    if (!("fills" in node)) return;
    const variable = figma.variables.getVariableById(variableId);
    if (!variable) {
      console.warn(`Variable not found: ${variableId}`);
      return;
    }
    let fill = {
      type: "SOLID",
      color: { r: 1, g: 1, b: 1 }
    };
    fill = figma.variables.setBoundVariableForPaint(fill, "color", variable);
    node.fills = [fill];
  }
  function parseVariableWithOpacity(varName) {
    const opacityMatch = varName.match(/^(.+)\/(\d+)$/);
    if (opacityMatch) {
      return {
        baseName: opacityMatch[1],
        opacity: parseInt(opacityMatch[2], 10) / 100
      };
    }
    return { baseName: varName, opacity: void 0 };
  }
  function bindFillToVariableWithOpacity(node, variableName) {
    const variable = getOrCreateVariableWithOpacity(variableName);
    if (variable) {
      bindFillToVariable(node, variable.id);
    } else {
      console.warn(`Variable not found: ${variableName}`);
    }
  }
  function bindStrokeToVariable(node, variableId, weight = 1, align = "INSIDE") {
    if (!("strokes" in node)) return;
    const variable = figma.variables.getVariableById(variableId);
    if (!variable) {
      console.warn(`Variable not found: ${variableId}`);
      return;
    }
    let stroke = {
      type: "SOLID",
      color: { r: 1, g: 1, b: 1 }
    };
    stroke = figma.variables.setBoundVariableForPaint(stroke, "color", variable);
    node.strokes = [stroke];
    node.strokeWeight = weight;
    if ("strokeAlign" in node) {
      node.strokeAlign = align;
    }
  }
  async function createTextNode(text, fontSize, fontWeight = 400) {
    const textNode = figma.createText();
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    if (fontWeight >= 600) {
      await figma.loadFontAsync({ family: "Inter", style: "Semi Bold" });
    } else if (fontWeight >= 500) {
      await figma.loadFontAsync({ family: "Inter", style: "Medium" });
    }
    textNode.characters = text;
    textNode.fontSize = fontSize;
    if (fontWeight >= 600) {
      textNode.fontName = { family: "Inter", style: "Semi Bold" };
    } else if (fontWeight >= 500) {
      textNode.fontName = { family: "Inter", style: "Medium" };
    } else {
      textNode.fontName = { family: "Inter", style: "Regular" };
    }
    return textNode;
  }
  async function createRowLabel(text, x, y) {
    const textNode = figma.createText();
    await figma.loadFontAsync({ family: "Inter", style: "Medium" });
    textNode.characters = text;
    textNode.fontSize = FONT_SIZE.xs;
    textNode.fontName = { family: "Inter", style: "Medium" };
    const mutedVar = getVariableByName(VAR_NAMES.text.subtle);
    if (mutedVar) {
      let fill = {
        type: "SOLID",
        color: { r: 0.5, g: 0.5, b: 0.5 }
      };
      fill = figma.variables.setBoundVariableForPaint(fill, "color", mutedVar);
      textNode.fills = [fill];
    } else {
      textNode.fills = [
        {
          type: "SOLID",
          color: { r: 0.5, g: 0.5, b: 0.5 }
        }
      ];
    }
    textNode.x = x;
    textNode.y = y;
    return textNode;
  }
  async function createColumnHeaders(headers, y, frame) {
    for (const header of headers) {
      const labelNode = await createRowLabel(header.text, header.x, y);
      frame.appendChild(labelNode);
    }
  }
  var _kumoColorsCollection = null;
  var _variableCache = /* @__PURE__ */ new Map();
  function initializeColorVariables() {
    var _a6, _b3;
    if (_kumoColorsCollection) {
      return _kumoColorsCollection;
    }
    const collections = figma.variables.getLocalVariableCollections();
    let kumoColors = collections.find(
      (c) => c.name === figma_variables_default.collectionName
    );
    if (!kumoColors) {
      console.log(`Creating ${figma_variables_default.collectionName} collection...`);
      kumoColors = figma.variables.createVariableCollection(
        figma_variables_default.collectionName
      );
      kumoColors.renameMode(kumoColors.modes[0].modeId, "Light");
      kumoColors.addMode("Dark");
    }
    _kumoColorsCollection = kumoColors;
    const lightModeId = (_a6 = kumoColors.modes.find((m) => m.name === "Light")) == null ? void 0 : _a6.modeId;
    const darkModeId = (_b3 = kumoColors.modes.find((m) => m.name === "Dark")) == null ? void 0 : _b3.modeId;
    if (!lightModeId || !darkModeId) {
      console.warn("Could not find Light/Dark modes in collection");
      return kumoColors;
    }
    const existingVars = kumoColors.variableIds.map((id) => figma.variables.getVariableById(id)).filter((v) => v !== null);
    for (const varDef of figma_variables_default.variables) {
      const existing = existingVars.find((v) => v.name === varDef.name);
      if (existing) {
        _variableCache.set(varDef.name, existing);
        continue;
      }
      const variable = figma.variables.createVariable(
        varDef.name,
        kumoColors,
        "COLOR"
      );
      const lightColor = varDef.light.a !== void 0 ? {
        r: varDef.light.r,
        g: varDef.light.g,
        b: varDef.light.b,
        a: varDef.light.a
      } : {
        r: varDef.light.r,
        g: varDef.light.g,
        b: varDef.light.b
      };
      variable.setValueForMode(lightModeId, lightColor);
      const darkColor = varDef.dark.a !== void 0 ? {
        r: varDef.dark.r,
        g: varDef.dark.g,
        b: varDef.dark.b,
        a: varDef.dark.a
      } : {
        r: varDef.dark.r,
        g: varDef.dark.g,
        b: varDef.dark.b
      };
      variable.setValueForMode(darkModeId, darkColor);
      _variableCache.set(varDef.name, variable);
    }
    console.log(
      `\u2705 Initialized ${figma_variables_default.variables.length} color variables`
    );
    return kumoColors;
  }
  function getVariableByName(variableName) {
    const cached = _variableCache.get(variableName);
    if (cached) {
      return cached;
    }
    const collections = figma.variables.getLocalVariableCollections();
    const kumoColors = collections.find(
      (c) => c.name === figma_variables_default.collectionName
    );
    if (!kumoColors) {
      console.warn(
        `${figma_variables_default.collectionName} collection not found. Call initializeColorVariables() first.`
      );
      return void 0;
    }
    const variables = kumoColors.variableIds.map((id) => figma.variables.getVariableById(id)).filter((v) => v !== null);
    const variable = variables.find((v) => v.name === variableName);
    if (variable) {
      _variableCache.set(variableName, variable);
      return variable;
    }
    console.warn(
      `Variable "${variableName}" not found in ${figma_variables_default.collectionName} collection`
    );
    return void 0;
  }
  function getOrCreateVariableWithOpacity(variableNameWithOpacity) {
    var _a6, _b3;
    const { baseName, opacity } = parseVariableWithOpacity(
      variableNameWithOpacity
    );
    if (opacity === void 0) {
      return getVariableByName(baseName);
    }
    const opacityVarName = `${baseName}/${Math.round(opacity * 100)}`;
    const cached = _variableCache.get(opacityVarName);
    if (cached) {
      return cached;
    }
    const baseVariable = getVariableByName(baseName);
    if (!baseVariable) {
      return void 0;
    }
    const collections = figma.variables.getLocalVariableCollections();
    const kumoColors = collections.find(
      (c) => c.name === figma_variables_default.collectionName
    );
    if (!kumoColors) {
      return void 0;
    }
    const lightModeId = (_a6 = kumoColors.modes.find((m) => m.name === "Light")) == null ? void 0 : _a6.modeId;
    const darkModeId = (_b3 = kumoColors.modes.find((m) => m.name === "Dark")) == null ? void 0 : _b3.modeId;
    if (!lightModeId || !darkModeId) {
      return void 0;
    }
    const baseVarDef = figma_variables_default.variables.find(
      (v) => v.name === baseName
    );
    if (!baseVarDef) {
      console.warn(`Base variable definition not found for ${baseName}`);
      return void 0;
    }
    const opacityVariable = figma.variables.createVariable(
      opacityVarName,
      kumoColors,
      "COLOR"
    );
    const lightColor = {
      r: 1 + (baseVarDef.light.r - 1) * opacity,
      g: 1 + (baseVarDef.light.g - 1) * opacity,
      b: 1 + (baseVarDef.light.b - 1) * opacity,
      a: 1
    };
    const darkColor = {
      r: baseVarDef.dark.r * opacity,
      g: baseVarDef.dark.g * opacity,
      b: baseVarDef.dark.b * opacity,
      a: 1
    };
    opacityVariable.setValueForMode(lightModeId, lightColor);
    opacityVariable.setValueForMode(darkModeId, darkColor);
    console.log(`\u2705 Created opacity variable: ${opacityVarName}`);
    _variableCache.set(opacityVarName, opacityVariable);
    return opacityVariable;
  }
  function setWhiteTextColor(textNode) {
    const fill = {
      type: "SOLID",
      color: { r: 1, g: 1, b: 1 }
    };
    textNode.fills = [fill];
  }
  function bindTextColorToVariable(textNode, variableId) {
    const variable = figma.variables.getVariableById(variableId);
    if (!variable) {
      console.warn("Variable not found: " + variableId);
      figma.notify(`\u26A0\uFE0F Text color variable not found: ${variableId}`, {
        error: true
      });
      return;
    }
    let fill = {
      type: "SOLID",
      color: { r: 1, g: 1, b: 1 }
    };
    fill = figma.variables.setBoundVariableForPaint(fill, "color", variable);
    textNode.fills = [fill];
  }
  function getKumoColorsModes() {
    const collections = figma.variables.getLocalVariableCollections();
    const kumoColors = collections.find((c) => c.name === "kumo-colors");
    if (!kumoColors) {
      console.warn("kumo-colors collection not found");
      return null;
    }
    const lightMode = kumoColors.modes.find(
      (m) => m.name.toLowerCase() === "light"
    );
    const darkMode = kumoColors.modes.find(
      (m) => m.name.toLowerCase() === "dark"
    );
    if (!lightMode || !darkMode) {
      console.warn("Light or dark mode not found in kumo-colors collection");
      return null;
    }
    return {
      collection: kumoColors,
      lightModeId: lightMode.modeId,
      darkModeId: darkMode.modeId
    };
  }
  function createModeSection(page, sectionName, mode) {
    const frame = figma.createFrame();
    frame.name = `${sectionName} (${mode})`;
    frame.layoutMode = "NONE";
    const surfaceVar = getVariableByName(VAR_NAMES.color.base);
    if (surfaceVar) {
      let fill = {
        type: "SOLID",
        color: { r: 1, g: 1, b: 1 }
      };
      fill = figma.variables.setBoundVariableForPaint(fill, "color", surfaceVar);
      frame.fills = [fill];
    } else {
      frame.fills = [
        {
          type: "SOLID",
          color: mode === "light" ? { r: 1, g: 1, b: 1 } : { r: 0.067, g: 0.067, b: 0.067 }
          // #111111
        }
      ];
    }
    const modesInfo = getKumoColorsModes();
    if (modesInfo) {
      const modeId = mode === "light" ? modesInfo.lightModeId : modesInfo.darkModeId;
      frame.setExplicitVariableModeForCollection(modesInfo.collection, modeId);
    }
    page.appendChild(frame);
    return { section: frame, frame };
  }
  function findComponentSet(componentSetName) {
    const currentPage = figma.currentPage;
    function findInNode(node) {
      if (node.type === "COMPONENT_SET" && node.name === componentSetName) {
        return node;
      }
      if ("children" in node && node.children) {
        for (let i = 0; i < node.children.length; i++) {
          const found = findInNode(node.children[i]);
          if (found) return found;
        }
      }
      return void 0;
    }
    for (let i = 0; i < currentPage.children.length; i++) {
      const found = findInNode(currentPage.children[i]);
      if (found) return found;
    }
    console.warn("ComponentSet not found: " + componentSetName);
    return void 0;
  }
  function createComponentInstance(componentSetName, variantProps) {
    const componentSet = findComponentSet(componentSetName);
    if (!componentSet) {
      return void 0;
    }
    const variantName = Object.entries(variantProps).map(function(entry) {
      return entry[0] + "=" + entry[1];
    }).join(", ");
    const children = componentSet.children;
    if (!children) {
      return void 0;
    }
    const variant = children.find(function(child) {
      return child.type === "COMPONENT" && child.name === variantName;
    });
    if (!variant) {
      console.warn(
        "Variant not found in " + componentSetName + ": " + variantName
      );
      return void 0;
    }
    return variant.createInstance();
  }

  // src/parsers/tailwind-to-figma.ts
  function getOrDefault(scale, key, fallback) {
    const value = scale[key];
    return value !== void 0 ? value : fallback;
  }
  var SPACING_SCALE = theme_data_default.tailwind.spacing.scale;
  var FONT_SIZE_SCALE = __spreadProps(__spreadValues({}, theme_data_default.kumo.fontSize), {
    // Extended sizes from Tailwind defaults
    xl: theme_data_default.tailwind.fontSize.xl,
    "2xl": theme_data_default.tailwind.fontSize["2xl"],
    "3xl": theme_data_default.tailwind.fontSize["3xl"]
  });
  var BORDER_RADIUS_SCALE = {
    none: theme_data_default.tailwind.borderRadius.none,
    xs: theme_data_default.tailwind.borderRadius.xs,
    sm: theme_data_default.tailwind.borderRadius.sm,
    DEFAULT: theme_data_default.tailwind.borderRadius.sm,
    // Same as sm
    md: theme_data_default.tailwind.borderRadius.md,
    lg: theme_data_default.tailwind.borderRadius.lg,
    xl: theme_data_default.tailwind.borderRadius.xl,
    "2xl": theme_data_default.tailwind.borderRadius["2xl"],
    "3xl": theme_data_default.tailwind.borderRadius["3xl"],
    "4xl": theme_data_default.tailwind.borderRadius["4xl"],
    full: theme_data_default.tailwind.borderRadius.full
  };
  var FONT_WEIGHT_SCALE = theme_data_default.tailwind.fontWeight;
  var COLOR_TO_VARIABLE = {
    // Background colors (--color-kumo-* tokens from theme-kumo.css)
    "bg-kumo-base": "color-kumo-base",
    "bg-kumo-elevated": "color-kumo-elevated",
    "bg-kumo-recessed": "color-kumo-recessed",
    "bg-kumo-overlay": "color-kumo-overlay",
    "bg-kumo-contrast": "color-kumo-contrast",
    "bg-kumo-control": "color-kumo-control",
    "bg-kumo-tint": "color-kumo-tint",
    "bg-kumo-interact": "color-kumo-interact",
    "bg-kumo-fill": "color-kumo-fill",
    "bg-kumo-brand": "color-kumo-brand",
    "bg-kumo-brand-hover": "color-kumo-brand-hover",
    "bg-kumo-line": "color-kumo-line",
    "bg-kumo-hairline": "color-kumo-hairline",
    "bg-kumo-info": "color-kumo-info",
    "bg-kumo-info-tint": "color-kumo-info-tint",
    "bg-kumo-warning": "color-kumo-warning",
    "bg-kumo-warning-tint": "color-kumo-warning-tint",
    "bg-kumo-danger": "color-kumo-danger",
    "bg-kumo-danger-tint": "color-kumo-danger-tint",
    "bg-kumo-success": "color-kumo-success",
    "bg-kumo-success-tint": "color-kumo-success-tint",
    "bg-kumo-badge-secondary": "color-kumo-badge-secondary",
    "bg-kumo-badge-red": "color-kumo-badge-red",
    "bg-kumo-badge-green": "color-kumo-badge-green",
    "bg-kumo-badge-orange": "color-kumo-badge-orange",
    "bg-kumo-badge-purple": "color-kumo-badge-purple",
    "bg-kumo-badge-teal": "color-kumo-badge-teal",
    "bg-kumo-badge-blue": "color-kumo-badge-blue",
    "bg-kumo-badge-neutral": "color-kumo-badge-neutral",
    "bg-kumo-badge-inverted": "color-kumo-badge-inverted",
    "bg-transparent": null,
    // No fill
    "bg-inherit": null,
    // No fill
    // Text colors (--text-color-kumo-* tokens from theme-kumo.css)
    "text-kumo-info": "text-color-kumo-info",
    "text-kumo-badge-inverted": "text-color-kumo-badge-inverted",
    "text-kumo-badge-neutral-subtle": "text-color-kumo-badge-neutral-subtle",
    "text-kumo-badge-teal-subtle": "text-color-kumo-badge-teal-subtle",
    "text-white": null,
    // Hardcoded white
    "text-kumo-default": "text-color-kumo-default",
    "text-kumo-inverse": "text-color-kumo-inverse",
    "text-kumo-strong": "text-color-kumo-strong",
    "text-kumo-subtle": "text-color-kumo-subtle",
    "text-kumo-inactive": "text-color-kumo-inactive",
    "text-kumo-brand": "text-color-kumo-brand",
    "text-kumo-link": "text-color-kumo-link",
    "text-kumo-success": "text-color-kumo-success",
    "text-kumo-danger": "text-color-kumo-danger",
    "text-kumo-warning": "text-color-kumo-warning",
    "!text-white": null,
    // Hardcoded white (important)
    "!text-kumo-default": "text-color-kumo-default",
    "!text-kumo-danger": "text-color-kumo-danger",
    // Border colors (use --color-kumo-* tokens)
    "border-kumo-line": "color-kumo-line",
    "border-kumo-hairline": "color-kumo-hairline",
    "border-kumo-brand": "color-kumo-brand",
    "border-kumo-fill": "color-kumo-fill",
    "border-kumo-info": "color-kumo-info",
    "border-kumo-warning": "color-kumo-warning",
    "border-kumo-danger": "color-kumo-danger",
    "border-kumo-success": "color-kumo-success",
    "ring-kumo-line": "color-kumo-line",
    "ring-kumo-hairline": "color-kumo-hairline",
    "ring-kumo-danger": "color-kumo-danger"
  };
  function parseTailwindClasses(classes) {
    const result = {};
    const classList = classes.split(/\s+/).filter(Boolean);
    for (const cls of classList) {
      const stateMatch = cls.match(
        /^(hover|focus|active|disabled|pressed):(.+)$/
      );
      if (stateMatch) {
        const state = stateMatch[1];
        const stateClass = stateMatch[2];
        const stateParsed = parseTailwindClasses(stateClass);
        if (Object.keys(stateParsed).length > 0) {
          if (!result.states) {
            result.states = {};
          }
          result.states[state] = stateParsed;
        }
        continue;
      }
      if (cls.includes(":") && !cls.startsWith("!")) {
        continue;
      }
      const arbitraryMatch = cls.match(
        /^(w|h|min-w|min-h|max-w|max-h)-\[(\d+(?:\.\d+)?)(px|rem|em)?\]$/
      );
      if (arbitraryMatch) {
        const property = arbitraryMatch[1];
        const value = parseFloat(arbitraryMatch[2]);
        const unit = arbitraryMatch[3] || "px";
        const pxValue = unit === "px" ? value : value * 16;
        if (property === "w") {
          result.width = pxValue;
        } else if (property === "h") {
          result.height = pxValue;
        } else if (property === "min-w") {
          result.minWidth = pxValue;
        } else if (property === "min-h") {
          result.minHeight = pxValue;
        } else if (property === "max-w") {
          result.maxWidth = pxValue;
        } else if (property === "max-h") {
          result.maxHeight = pxValue;
        }
        continue;
      }
      const minWidthMatch = cls.match(/^min-w-(\d+\.?\d*)$/);
      if (minWidthMatch) {
        result.minWidth = getOrDefault(
          SPACING_SCALE,
          minWidthMatch[1],
          parseFloat(minWidthMatch[1]) * 4
        );
        continue;
      }
      const heightMatch = cls.match(/^h-(\d+\.?\d*)$/);
      if (heightMatch) {
        result.height = getOrDefault(
          SPACING_SCALE,
          heightMatch[1],
          parseFloat(heightMatch[1]) * 4
        );
        continue;
      }
      const sizeMatch = cls.match(/^size-(\d+\.?\d*)$/);
      if (sizeMatch) {
        const size = getOrDefault(
          SPACING_SCALE,
          sizeMatch[1],
          parseFloat(sizeMatch[1]) * 4
        );
        result.width = size;
        result.height = size;
        continue;
      }
      const pxMatch = cls.match(/^px-(\d+\.?\d*)$/);
      if (pxMatch) {
        result.paddingX = getOrDefault(
          SPACING_SCALE,
          pxMatch[1],
          parseFloat(pxMatch[1]) * 4
        );
        continue;
      }
      const pyMatch = cls.match(/^py-(\d+\.?\d*)$/);
      if (pyMatch) {
        result.paddingY = getOrDefault(
          SPACING_SCALE,
          pyMatch[1],
          parseFloat(pyMatch[1]) * 4
        );
        continue;
      }
      const gapMatch = cls.match(/^gap-(\d+\.?\d*)$/);
      if (gapMatch) {
        result.gap = getOrDefault(
          SPACING_SCALE,
          gapMatch[1],
          parseFloat(gapMatch[1]) * 4
        );
        continue;
      }
      const radiusMatch = cls.match(/^rounded-?(\w*)$/);
      if (radiusMatch) {
        const key = radiusMatch[1] || "DEFAULT";
        result.borderRadius = getOrDefault(
          BORDER_RADIUS_SCALE,
          key,
          BORDER_RADIUS_SCALE.DEFAULT
        );
        continue;
      }
      const fontMatch = cls.match(/^text-(xs|sm|base|lg|xl|2xl|3xl)$/);
      if (fontMatch) {
        result.fontSize = FONT_SIZE_SCALE[fontMatch[1]];
        continue;
      }
      const fontWeightMatch = cls.match(
        /^font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/
      );
      if (fontWeightMatch) {
        result.fontWeight = FONT_WEIGHT_SCALE[fontWeightMatch[1]];
        continue;
      }
      if (cls.startsWith("bg-")) {
        const opacityMatch = cls.match(/^(bg-[^/]+)\/([0-9]+)$/);
        if (opacityMatch) {
          const baseClass = opacityMatch[1];
          const opacityValue = opacityMatch[2];
          const varName = COLOR_TO_VARIABLE[baseClass];
          if (varName !== void 0) {
            result.fillVariable = `${varName}/${opacityValue}`;
            result.fillOpacity = parseInt(opacityValue, 10) / 100;
          }
        } else {
          const varName = COLOR_TO_VARIABLE[cls];
          if (varName !== void 0) {
            result.fillVariable = varName;
          }
        }
        continue;
      }
      if (cls.startsWith("text-") || cls.startsWith("!text-")) {
        const opacityMatch = cls.match(/^(!?text-[^/]+)\/([0-9]+)$/);
        if (opacityMatch) {
          const baseClass = opacityMatch[1];
          const opacityValue = opacityMatch[2];
          const varName = COLOR_TO_VARIABLE[baseClass];
          result.textOpacity = parseInt(opacityValue, 10) / 100;
          if (varName !== void 0) {
            result.textVariable = varName !== null ? `${varName}/${opacityValue}` : null;
          }
          if (baseClass === "text-white" || baseClass === "!text-white") {
            result.isWhiteText = true;
          }
        } else {
          const varName = COLOR_TO_VARIABLE[cls];
          if (varName !== void 0) {
            result.textVariable = varName;
            if (cls === "text-white" || cls === "!text-white") {
              result.isWhiteText = true;
            }
          }
        }
        continue;
      }
      if (cls === "border" || cls.startsWith("border-")) {
        result.hasBorder = true;
        if (cls === "border") {
          result.strokeWeight = 1;
        } else {
          const widthMatch = cls.match(/^border-(\d+)$/);
          if (widthMatch) {
            result.strokeWeight = parseInt(widthMatch[1], 10);
            continue;
          }
        }
        if (cls === "border-dashed") {
          result.borderStyle = "dashed";
          result.dashPattern = [4, 4];
        } else if (cls.startsWith("border-") && !cls.includes("dashed")) {
          const opacityMatch = cls.match(/^(border-[^/]+)\/([0-9]+)$/);
          if (opacityMatch) {
            const baseClass = opacityMatch[1];
            const opacityValue = opacityMatch[2];
            const varName = COLOR_TO_VARIABLE[baseClass];
            if (varName) {
              result.strokeVariable = `${varName}/${opacityValue}`;
              result.strokeOpacity = parseInt(opacityValue, 10) / 100;
            }
          } else {
            const varName = COLOR_TO_VARIABLE[cls];
            if (varName) {
              result.strokeVariable = varName;
            }
          }
        }
        continue;
      }
      if (cls === "ring" || cls.startsWith("ring-")) {
        result.hasBorder = true;
        const opacityMatch = cls.match(/^(ring-[^/]+)\/([0-9]+)$/);
        if (opacityMatch) {
          const baseClass = opacityMatch[1];
          const opacityValue = opacityMatch[2];
          const varName = COLOR_TO_VARIABLE[baseClass];
          if (varName) {
            result.strokeVariable = `${varName}/${opacityValue}`;
            result.strokeOpacity = parseInt(opacityValue, 10) / 100;
          }
        } else {
          const varName = COLOR_TO_VARIABLE[cls];
          if (varName) {
            result.strokeVariable = varName;
          }
        }
        continue;
      }
    }
    return result;
  }

  // src/logger.ts
  var LOG_LEVEL = 1 /* INFO */;
  function log(level, ...args) {
    if (level < LOG_LEVEL) {
      return;
    }
    switch (level) {
      case 0 /* DEBUG */:
      case 1 /* INFO */:
        console.log(...args);
        break;
      case 2 /* WARN */:
        console.warn(...args);
        break;
      case 3 /* ERROR */:
        console.error(...args);
        break;
    }
  }
  function logInfo(...args) {
    log(1 /* INFO */, ...args);
  }
  function logWarn(...args) {
    log(2 /* WARN */, "\u26A0\uFE0F", ...args);
  }
  function logError(...args) {
    log(3 /* ERROR */, "\u274C", ...args);
  }
  function logComplete(...args) {
    log(1 /* INFO */, "\u2705", ...args);
  }
  function logStart(component, context) {
    var msg = component + ": Starting generation";
    if (context) {
      msg += " at " + context;
    }
    log(1 /* INFO */, "\u{1F3A8}", msg);
  }
  function logProgress(component, message) {
    log(1 /* INFO */, "\u{1F4E6}", component + ": " + message);
  }

  // ../kumo/ai/component-registry.json
  var component_registry_default = { version: "1.0.0", components: { Autocomplete: { name: "Autocomplete", type: "component", description: "Autocomplete \u2014 free-form text input with an optional filtered suggestion list.", importPath: "@cloudflare/kumo", category: "Input", props: { items: { type: "unknown[]", required: true, description: "Array of items to display in the dropdown" }, value: { type: "string | number | string[]", optional: true, description: "The controlled input value" }, open: { type: "boolean", optional: true, description: "Whether the popup is open (controlled)" }, children: { type: "ReactNode", optional: true, description: "Autocomplete content (input group, popup content)" }, className: { type: "string", optional: true, description: "Additional CSS classes" }, label: { type: "ReactNode", optional: true, description: "Label content (enables Field wrapper)" }, required: { type: "boolean", optional: true, description: "Whether the field is required" }, labelTooltip: { type: "ReactNode", optional: true, description: "Tooltip content to display next to the label" }, description: { type: "ReactNode", optional: true, description: "Helper text displayed below the field" }, error: { type: "string | object", optional: true, description: "Error message or validation error object" } }, examples: ['<Autocomplete items={fruits}>\n      <Autocomplete.InputGroup placeholder="Search fruits\u2026" />\n      <Autocomplete.Content>\n        <Autocomplete.List>\n          {(item: string) => (\n            <Autocomplete.Item key={item} value={item}>\n              {item}\n            </Autocomplete.Item>\n          )}\n        </Autocomplete.List>\n      </Autocomplete.Content>\n    </Autocomplete>', '<div className="w-80">\n      <Autocomplete\n        items={languages}\n        label="Language"\n        description="Start typing to filter languages"\n        filter={filter}\n      >\n        <Autocomplete.InputGroup placeholder="Search a language\u2026" />\n        <Autocomplete.Content>\n          <Autocomplete.List>\n            {(item: Language) => (\n              <Autocomplete.Item key={item.value} value={item}>\n                {item.emoji} {item.label}\n              </Autocomplete.Item>\n            )}\n          </Autocomplete.List>\n        </Autocomplete.Content>\n      </Autocomplete>\n    </div>', '<div className="w-80">\n      <Autocomplete\n        items={countries}\n        label="Country"\n        error={{ message: "Please enter a valid country", match: true }}\n        filter={filter}\n      >\n        <Autocomplete.InputGroup placeholder="Search countries\u2026" />\n        <Autocomplete.Content>\n          <Autocomplete.List>\n            {(item: Country) => (\n              <Autocomplete.Item key={item.code} value={item}>\n                {item.label}\n              </Autocomplete.Item>\n            )}\n          </Autocomplete.List>\n        </Autocomplete.Content>\n      </Autocomplete>\n    </div>', '<Autocomplete items={servers}>\n      <Autocomplete.InputGroup placeholder="Select region\u2026" />\n      <Autocomplete.Content>\n        <Autocomplete.List>\n          {(group: ServerGroup) => (\n            <Autocomplete.Group key={group.value} items={group.items}>\n              <Autocomplete.GroupLabel>{group.value}</Autocomplete.GroupLabel>\n              <Autocomplete.Collection>\n                {(item: ServerLocation) => (\n                  <Autocomplete.Item key={item.value} value={item}>\n                    {item.label}\n                  </Autocomplete.Item>\n                )}\n              </Autocomplete.Collection>\n            </Autocomplete.Group>\n          )}\n        </Autocomplete.List>\n      </Autocomplete.Content>\n    </Autocomplete>', '<div className="flex flex-wrap items-center gap-4">\n      <Autocomplete items={fruits.slice(0, 10)}>\n        <Autocomplete.InputGroup size="xs" placeholder="xs" />\n        <Autocomplete.Content>\n          <Autocomplete.List>\n            {(item: string) => (\n              <Autocomplete.Item key={item} value={item}>\n                {item}\n              </Autocomplete.Item>\n            )}\n          </Autocomplete.List>\n        </Autocomplete.Content>\n      </Autocomplete>\n      <Autocomplete items={fruits.slice(0, 10)}>\n        <Autocomplete.InputGroup size="sm" placeholder="sm" />\n        <Autocomplete.Content>\n          <Autocomplete.List>\n            {(item: string) => (\n              <Autocomplete.Item key={item} value={item}>\n                {item}\n              </Autocomplete.Item>\n            )}\n          </Autocomplete.List>\n        </Autocomplete.Content>\n      </Autocomplete>\n      <Autocomplete items={fruits.slice(0, 10)}>\n        <Autocomplete.InputGroup size="base" placeholder="base (default)" />\n        <Autocomplete.Content>\n          <Autocomplete.List>\n            {(item: string) => (\n              <Autocomplete.Item key={item} value={item}>\n                {item}\n              </Autocomplete.Item>\n            )}\n          </Autocomplete.List>\n        </Autocomplete.Content>\n      </Autocomplete>\n      <Autocomplete items={fruits.slice(0, 10)}>\n        <Autocomplete.InputGroup size="lg" placeholder="lg" />\n        <Autocomplete.Content>\n          <Autocomplete.List>\n            {(item: string) => (\n              <Autocomplete.Item key={item} value={item}>\n                {item}\n              </Autocomplete.Item>\n            )}\n          </Autocomplete.List>\n        </Autocomplete.Content>\n      </Autocomplete>\n    </div>', '<div className="flex w-80 flex-col gap-3">\n      <Autocomplete\n        items={fruits}\n        value={value}\n        onValueChange={(v) => setValue(v)}\n      >\n        <Autocomplete.InputGroup placeholder="Type a fruit\u2026" />\n        <Autocomplete.Content>\n          <Autocomplete.List>\n            {(item: string) => (\n              <Autocomplete.Item key={item} value={item}>\n                {item}\n              </Autocomplete.Item>\n            )}\n          </Autocomplete.List>\n        </Autocomplete.Content>\n      </Autocomplete>\n      {value && (\n        <p className="text-sm text-kumo-subtle">\n          Value: <span className="font-medium text-kumo-default">{value}</span>\n        </p>\n      )}\n    </div>'], colors: ["bg-kumo-control", "bg-kumo-line", "bg-kumo-tint", "border-kumo-line", "ring-kumo-line", "text-kumo-default", "text-kumo-strong"], subComponents: { InputGroup: { name: "InputGroup", description: "InputGroup sub-component", props: {} }, Content: { name: "Content", description: "Content sub-component", props: { children: { type: "ReactNode", optional: true }, className: { type: "string", optional: true }, align: { type: 'AutocompleteBase.Positioner.Props["align"]', optional: true }, alignOffset: { type: 'AutocompleteBase.Positioner.Props["alignOffset"]', optional: true }, side: { type: 'AutocompleteBase.Positioner.Props["side"]', optional: true }, sideOffset: { type: 'AutocompleteBase.Positioner.Props["sideOffset"]', optional: true }, anchor: { type: 'AutocompleteBase.Positioner.Props["anchor"]', optional: true }, positionMethod: { type: 'AutocompleteBase.Positioner.Props["positionMethod"]', optional: true }, collisionAvoidance: { type: 'AutocompleteBase.Positioner.Props["collisionAvoidance"]', optional: true }, collisionBoundary: { type: 'AutocompleteBase.Positioner.Props["collisionBoundary"]', optional: true }, collisionPadding: { type: 'AutocompleteBase.Positioner.Props["collisionPadding"]', optional: true }, sticky: { type: 'AutocompleteBase.Positioner.Props["sticky"]', optional: true }, disableAnchorTracking: { type: 'AutocompleteBase.Positioner.Props["disableAnchorTracking"]', optional: true } } }, Item: { name: "Item", description: "Item sub-component", props: {} }, GroupLabel: { name: "GroupLabel", description: "GroupLabel sub-component", props: {} }, Group: { name: "Group", description: "Group sub-component", props: {} }, Separator: { name: "Separator", description: "Separator sub-component", props: {} }, List: { name: "List", description: "List sub-component", props: {} }, Empty: { name: "Empty", description: "Empty sub-component (wraps AutocompleteBase)", props: {}, isPassThrough: true, baseComponent: "AutocompleteBase.Empty" }, Collection: { name: "Collection", description: "Collection sub-component (wraps AutocompleteBase)", props: {}, isPassThrough: true, baseComponent: "AutocompleteBase.Collection" } } }, Badge: { name: "Badge", type: "component", description: "Small status label for categorizing or highlighting content.", importPath: "@cloudflare/kumo", category: "Display", props: { variant: { type: "enum", optional: true, description: 'Color variant of the badge. Recommended semantic variants:\n- `"primary"` \u2014 Primary badge\n- `"secondary"` \u2014 Secondary badge\n- `"error"` \u2014 Error badge\n- `"warning"` \u2014 Warning badge\n- `"success"` \u2014 Success badge\n- `"info"` \u2014 Info badge\n\nAdditional token variants:\n- `"red"`, `"orange"`, `"green"`, `"teal"`, `"blue"`, `"purple"`, `"neutral"`\n- `"teal-subtle"`, `"neutral-subtle"`\n- `"inverted"`\n- `"outline"` \u2014 Bordered badge with the base background\n- `"beta"` \u2014 Dashed-border badge for beta/experimental features', values: ["primary", "secondary", "error", "warning", "success", "destructive", "info", "beta", "outline", "red", "green", "neutral", "orange", "purple", "teal", "teal-subtle", "blue"], descriptions: { primary: "Primary badge", secondary: "Secondary badge", error: "Error badge", warning: "Warning badge", success: "Success badge", destructive: "Deprecated. Use red instead.", info: "Info badge", beta: "Indicates beta or experimental features", outline: "Bordered badge with base background", red: "Red badge", green: "Green badge", neutral: "Neutral badge", orange: "Orange badge", purple: "Purple badge", teal: "Teal badge", "teal-subtle": "Subtle teal badge", blue: "Blue badge" }, classes: { primary: "bg-kumo-badge-inverted text-kumo-badge-inverted", secondary: "bg-kumo-badge-secondary text-kumo-badge-neutral-subtle", error: "bg-kumo-danger-tint text-kumo-danger", warning: "bg-kumo-warning-tint text-kumo-warning", success: "bg-kumo-success-tint text-kumo-success", destructive: "bg-kumo-badge-red text-white", info: "bg-kumo-info-tint text-kumo-info", beta: "border border-dashed border-kumo-brand bg-transparent text-kumo-link", outline: "border border-kumo-fill bg-kumo-base text-kumo-default", red: "bg-kumo-badge-red text-white", green: "bg-kumo-badge-green text-white", neutral: "bg-kumo-badge-neutral text-white", orange: "bg-kumo-badge-orange text-black", purple: "bg-kumo-badge-purple text-white", teal: "bg-kumo-badge-teal text-white", "teal-subtle": "bg-kumo-badge-teal-subtle text-kumo-badge-teal-subtle", blue: "bg-kumo-badge-blue text-white" }, default: "primary" }, className: { type: "string", optional: true, description: "Additional CSS classes merged via `cn()`." }, children: { type: "ReactNode", optional: true, description: "Content rendered inside the badge." }, appearance: { type: "enum", optional: true, description: 'Visual appearance of the badge.\n- `"filled"` \u2014 Filled background using the variant color (default)\n- `"dot"` \u2014 Outlined badge with a colored circle dot. Only `success`,   `warning`, `error`, and `neutral` variants show a dot. Dot badges do not   accept icons.', values: ["filled", "dot"], descriptions: { filled: "Filled badge with background color (default)", dot: "Outlined badge with a colored circle dot indicating status" }, classes: { dot: "gap-1.5 bg-transparent text-kumo-default ring ring-kumo-hairline" }, default: "filled" }, icon: { type: "ReactNode", optional: true, description: "Icon from `@phosphor-icons/react` or a React element. Rendered before children." } }, examples: ['<div className="flex flex-wrap items-center gap-2">\n      <Badge variant="primary">Primary</Badge>\n      <Badge variant="secondary">Secondary</Badge>\n      <Badge variant="error">Error</Badge>\n      <Badge variant="success">Success</Badge>\n      <Badge variant="warning">Warning</Badge>\n      <Badge variant="info">Info</Badge>\n      <Badge variant="outline">Outline</Badge>\n      <Badge variant="beta">Beta</Badge>\n    </div>', '<div className="flex flex-wrap items-center gap-2">\n      <Badge variant="neutral">Neutral</Badge>\n      <Badge variant="red">Red</Badge>\n      <Badge variant="green">Green</Badge>\n      <Badge variant="orange">Orange</Badge>\n      <Badge variant="teal">Teal</Badge>\n      <Badge variant="blue">Blue</Badge>\n      <Badge variant="purple">Purple</Badge>\n    </div>', '<p className="flex items-center gap-2">\n      Workers\n      <Badge variant="secondary">New</Badge>\n    </p>', '<Badge icon={CheckCircleIcon} variant="success">\n      Verified\n    </Badge>', '<Link href="/changelog" variant="plain">\n      <Badge variant="outline">View changelog</Badge>\n    </Link>', '<div className="flex flex-wrap items-center gap-2">\n      <Badge variant="success" appearance="dot">\n        Healthy\n      </Badge>\n      <Badge variant="warning" appearance="dot">\n        Warning\n      </Badge>\n      <Badge variant="error" appearance="dot">\n        Error\n      </Badge>\n      <Badge variant="neutral" appearance="dot">\n        Neutral\n      </Badge>\n    </div>'], colors: ["bg-kumo-badge-blue", "bg-kumo-badge-green", "bg-kumo-badge-inverted", "bg-kumo-badge-neutral", "bg-kumo-badge-orange", "bg-kumo-badge-purple", "bg-kumo-badge-red", "bg-kumo-badge-secondary", "bg-kumo-badge-teal", "bg-kumo-badge-teal-subtle", "bg-kumo-base", "bg-kumo-danger-tint", "bg-kumo-info-tint", "bg-kumo-success", "bg-kumo-success-tint", "bg-kumo-warning-tint", "border-kumo-brand", "border-kumo-fill", "ring-kumo-hairline", "text-kumo-badge-inverted", "text-kumo-badge-neutral-subtle", "text-kumo-badge-teal-subtle", "text-kumo-danger", "text-kumo-default", "text-kumo-info", "text-kumo-link", "text-kumo-success", "text-kumo-warning"], baseStyles: "inline-flex w-fit flex-none shrink-0 items-center justify-self-start gap-1 rounded-full px-2 py-0.5 text-xs/4 font-medium whitespace-nowrap [a:hover_&]:ring [a:hover_&]:ring-current" }, Banner: { name: "Banner", type: "component", description: "Full-width message bar with an optional trailing CTA slot.", importPath: "@cloudflare/kumo", category: "Feedback", props: { className: { type: "string", optional: true, description: "Additional CSS classes merged via `cn()`." }, id: { type: "string", optional: true }, lang: { type: "string", optional: true }, icon: { type: "ReactNode", optional: true, description: "Icon element rendered before the banner content (e.g. from `@phosphor-icons/react`)." }, title: { type: "string", optional: true, description: "Primary heading text for the banner. Use for i18n string injection." }, description: { type: "ReactNode", optional: true, description: "Secondary description text displayed below the title. Use for i18n string injection." }, action: { type: "ReactNode", optional: true, description: "Action slot for a CTA button or link. Compact banners render a Kumo `Link` inline with the description; CTAs render at the trailing end. Use `Banner.Action` for accent-aware CTAs that self-style to the banner variant; other nodes are rendered as-is. Multiple actions can be passed in a Fragment. Only used in structured mode (with `title` or `description`)." }, text: { type: "string", optional: true }, children: { type: "ReactNode", optional: true }, variant: { type: "enum", optional: true, description: 'Visual style of the banner.\n- `"default"` \u2014 Informational blue banner for general messages\n- `"alert"` \u2014 Warning yellow banner for cautionary messages\n- `"error"` \u2014 Error red banner for critical issues\n- `"secondary"` \u2014 Neutral banner for secondary messages', values: ["default", "alert", "error", "secondary"], descriptions: { default: "Informational banner for general messages", alert: "Warning banner for cautionary messages", error: "Error banner for critical issues", secondary: "Neutral banner for secondary messages" }, classes: { default: "bg-kumo-info-tint text-kumo-info", alert: "bg-kumo-warning-tint text-kumo-warning", error: "bg-kumo-danger-tint text-kumo-danger", secondary: "bg-kumo-contrast/5 text-kumo-default/70" }, default: "default" }, size: { type: "enum", optional: true, description: 'Size of the banner. A `"sm"` banner uses tighter spacing and `text-sm`, renders a Kumo `Link` action inline with the description, and sets its `Banner.Action` children to the `"xs"` size \u2014 suited to dialogs and other tight spaces.', values: ["base", "sm"], descriptions: { base: "Default banner size", sm: "Compact banner for dialogs and tight spaces" }, classes: { base: "items-start gap-3 rounded-lg px-4 py-3 text-base", sm: "items-center gap-2 rounded-md px-3 py-2 text-sm" }, default: "base" } }, examples: [`<div className="w-full space-y-3">
      <Banner
        icon={<Info weight="fill" />}
        title="Update available"
        description="A new version is ready to install."
      />
      <Banner
        icon={<Warning weight="fill" />}
        variant="alert"
        title="Session expiring"
        description="Your session will expire in 5 minutes."
      />
      <Banner
        icon={<WarningCircle weight="fill" />}
        variant="error"
        title="Save failed"
        description="We couldn't save your changes. Please try again."
      />
      <Banner
        icon={<Info weight="fill" />}
        variant="secondary"
        title="Maintenance scheduled"
        description="This service will be unavailable for 10 minutes."
      />
    </div>`, '<Banner\n      icon={<Info weight="fill" />}\n      title="Update available"\n      description="A new version is ready to install."\n    />', '<Banner\n      icon={<Warning weight="fill" />}\n      variant="alert"\n      title="Session expiring"\n      description="Your session will expire in 5 minutes."\n    />', `<Banner
      icon={<WarningCircle weight="fill" />}
      variant="error"
      title="Save failed"
      description="We couldn't save your changes. Please try again."
    />`, '<Banner\n      icon={<Info weight="fill" />}\n      variant="secondary"\n      title="Maintenance scheduled"\n      description="This service will be unavailable for 10 minutes."\n    />', '<Banner\n      icon={<Info weight="fill" />}\n      title="Your changes have been saved."\n    />', '<Banner\n      icon={<Warning weight="fill" />}\n      variant="alert"\n      title="Review required"\n      description="Please review your billing information before proceeding."\n    />', '<Banner\n      icon={<Info weight="fill" />}\n      title="Custom content supported"\n      description={\n        <Text DANGEROUS_className="text-inherit">\n          This banner supports <strong>custom content</strong> with Text.\n        </Text>\n      }\n    />', `<div className="w-full space-y-3">
      <Banner
        icon={<Info weight="fill" />}
        title="Update available"
        description="A new version is ready to install."
        action={
          <>
            <Banner.Action>Update</Banner.Action>
            <Banner.Action variant="ghost" icon={<X />} aria-label="Dismiss" />
          </>
        }
      />
      <Banner
        variant="error"
        icon={<WarningCircle weight="fill" />}
        title="Save failed"
        description="We couldn't save your changes. Please try again."
        action={
          <>
            <Banner.Action>Retry</Banner.Action>
            <Banner.Action variant="ghost" icon={<X />} aria-label="Dismiss" />
          </>
        }
      />
      <Banner
        variant="alert"
        icon={<WarningCircle weight="fill" />}
        title="Save failed"
        description="We couldn't save your changes. Please try again."
        action={
          <>
            <Banner.Action>Retry</Banner.Action>
            <Banner.Action variant="ghost" icon={<X />} aria-label="Dismiss" />
          </>
        }
      />
      <Banner
        variant="secondary"
        icon={<WarningCircle weight="fill" />}
        title="Save failed"
        description="We couldn't save your changes. Please try again."
        action={
          <>
            <Banner.Action>Retry</Banner.Action>
            <Banner.Action variant="ghost" icon={<X />} aria-label="Dismiss" />
          </>
        }
      />
    </div>`, '<div className="w-full space-y-3">\n      <Banner\n        icon={<Warning weight="fill" />}\n        variant="error"\n        title="Your account is 90 days past due."\n        description="Pay now to avoid interruption."\n        action={\n          <>\n            <Banner.Action>Pay now</Banner.Action>\n            <Banner.Action variant="secondary">Go to billing</Banner.Action>\n          </>\n        }\n      />\n    </div>', '<Banner\n      icon={<Warning weight="fill" />}\n      variant="alert"\n      title="Review your payment method"\n      description="Add a credit or debit card directly in Billing to continue."\n      action={\n        <>\n          <Banner.Action\n            variant="secondary"\n            href="https://developers.cloudflare.com/billing/"\n            external\n          >\n            View docs\n          </Banner.Action>\n          <Banner.Action href="https://dash.cloudflare.com/">\n            Manage payments\n          </Banner.Action>\n        </>\n      }\n    />', `<div className="w-full space-y-3">
      <Banner
        icon={<Info weight="fill" />}
        title="Update available"
        description="A new version is ready to install."
        action={
          <>
            <Banner.Action>Update</Banner.Action>
            <Banner.Action variant="ghost" icon={<X />} aria-label="Dismiss" />
          </>
        }
      />
      <Banner
        variant="alert"
        icon={<Warning weight="fill" />}
        title="Session expiring"
        description="Your session will expire in 5 minutes."
        action={
          <>
            <Banner.Action>Extend</Banner.Action>
            <Banner.Action variant="ghost" icon={<X />} aria-label="Dismiss" />
          </>
        }
      />
      <Banner
        variant="error"
        icon={<WarningCircle weight="fill" />}
        title="Save failed"
        description="We couldn't save your changes. Please try again."
        action={
          <>
            <Banner.Action>Retry</Banner.Action>
            <Banner.Action variant="ghost" icon={<X />} aria-label="Dismiss" />
          </>
        }
      />
      <Banner
        variant="secondary"
        icon={<Info weight="fill" />}
        title="Heads up"
        description="This is a secondary informational banner."
        action={
          <>
            <Banner.Action>Got it</Banner.Action>
            <Banner.Action variant="ghost" icon={<X />} aria-label="Dismiss" />
          </>
        }
      />
    </div>`, '<Banner\n      size="sm"\n      description="A DNS record for puppies.cloudflare.dev already exists in this zone."\n      action={<Link href="#">Manage DNS for puppies.cloudflare.dev</Link>}\n    />', '<Banner\n      size="sm"\n      description="A DNS record for puppies.cloudflare.dev already exists in this zone."\n      action={\n        <>\n          <Banner.Action>Manage DNS</Banner.Action>\n          <Banner.Action variant="ghost">\n            <X />\n          </Banner.Action>\n        </>\n      }\n    />', '<Banner\n      size="sm"\n      description="A DNS record for puppies.cloudflare.dev already exists in this zone."\n    />', "<Banner icon={<Info />}>This is a simple banner using children.</Banner>"], colors: ["bg-kumo-contrast", "bg-kumo-danger-tint", "bg-kumo-info-tint", "bg-kumo-warning-tint", "fill-kumo-danger", "fill-kumo-info", "fill-kumo-interact", "fill-kumo-warning", "text-kumo-danger", "text-kumo-default", "text-kumo-info", "text-kumo-warning"], baseStyles: "flex w-full", subComponents: { Action: { name: "Action", description: "Action sub-component", props: {} } } }, Breadcrumbs: { name: "Breadcrumbs", type: "component", description: "Breadcrumbs component", importPath: "@cloudflare/kumo", category: "Display", props: { size: { type: "enum", optional: true, description: 'Size of the breadcrumbs.\n- `"sm"` \u2014 Compact breadcrumbs for dense UIs\n- `"base"` \u2014 Default breadcrumbs size', values: ["sm", "base"], descriptions: { sm: "Compact breadcrumbs for dense UIs", base: "Default breadcrumbs size" }, classes: { sm: "text-sm h-10 gap-0.5", base: "text-base h-12 gap-1" }, default: "base" }, children: { type: "ReactNode", optional: true }, className: { type: "string", optional: true, description: "Additional CSS classes merged via `cn()`." } }, examples: ['<Breadcrumbs>\n      <Breadcrumbs.Link href="#">Home</Breadcrumbs.Link>\n      <Breadcrumbs.Separator />\n      <Breadcrumbs.Link href="#">Docs</Breadcrumbs.Link>\n      <Breadcrumbs.Separator />\n      <Breadcrumbs.Current>Breadcrumbs</Breadcrumbs.Current>\n    </Breadcrumbs>', '<Breadcrumbs>\n      <Breadcrumbs.Link href="#" icon={<House size={16} />}>\n        Home\n      </Breadcrumbs.Link>\n      <Breadcrumbs.Separator />\n      <Breadcrumbs.Link href="#">Projects</Breadcrumbs.Link>\n      <Breadcrumbs.Separator />\n      <Breadcrumbs.Current>Current Project</Breadcrumbs.Current>\n    </Breadcrumbs>', '<Breadcrumbs>\n      <Breadcrumbs.Link href="#" icon={<House size={16} />}>\n        Home\n      </Breadcrumbs.Link>\n      <Breadcrumbs.Separator />\n      <Breadcrumbs.Link href="#">Docs</Breadcrumbs.Link>\n      <Breadcrumbs.Separator />\n      <Breadcrumbs.Current loading></Breadcrumbs.Current>\n    </Breadcrumbs>', "<Breadcrumbs>\n      <Breadcrumbs.Current icon={<House size={16} />}>\n        Worker Analytics\n      </Breadcrumbs.Current>\n    </Breadcrumbs>", '<Breadcrumbs>\n      <Breadcrumbs.Link href="#">Home</Breadcrumbs.Link>\n      <Breadcrumbs.Separator />\n      <Breadcrumbs.Current>Breadcrumbs</Breadcrumbs.Current>\n      <Breadcrumbs.Clipboard text="#" />\n    </Breadcrumbs>'], colors: ["text-kumo-inactive", "text-kumo-subtle", "text-kumo-success"], subComponents: { Link: { name: "Link", description: "Link sub-component", props: { href: { type: "string", required: true }, icon: { type: "React.ReactNode", optional: true } } }, Current: { name: "Current", description: "Current sub-component", props: { loading: { type: "boolean", optional: true }, icon: { type: "React.ReactNode", optional: true } } }, Separator: { name: "Separator", description: "Separator sub-component", props: {} }, Clipboard: { name: "Clipboard", description: "Clipboard sub-component", props: { text: { type: "string", required: true } } } } }, BubbleMap: { name: "BubbleMap", type: "component", description: "BubbleMap component", importPath: "@cloudflare/kumo", category: "Data Visualization", props: { echarts: { type: "typeof echarts", required: true, description: "The ECharts core instance imported by the consumer (passed in for tree-shaking). Requires `MapChart`, `ScatterChart`, `TooltipComponent`, and a renderer registered via `echarts.use([...])`." }, geoJson: { type: "MapGeoJson", required: true, description: "GeoJSON `FeatureCollection` for the land base." }, mapName: { type: "string", optional: true, description: "Optional stable ECharts map registry name. Set this when the same GeoJSON is parsed into new object instances across mounts and should reuse one global ECharts registration." }, data: { type: "T[]", required: true, description: "Raw data rows. Coordinates/value/name are read via the accessors below." }, lng: { type: "MapAccessor<T, number>", required: true, description: "Longitude accessor (key of `T` or `(row) => number`)." }, lat: { type: "MapAccessor<T, number>", required: true, description: "Latitude accessor (key of `T` or `(row) => number`)." }, value: { type: "MapAccessor<T, number>", required: true, description: "Value accessor \u2014 drives bubble size." }, name: { type: "MapAccessor<T, string>", optional: true, description: "Optional name accessor \u2014 used by the default tooltip." }, minRadius: { type: "number", optional: true, description: "Smallest bubble radius in px. Default: `6`." }, maxRadius: { type: "number", optional: true, description: "Largest bubble radius in px. Default: `26`." }, bubbleSize: { type: "(value: number) => number", optional: true, description: "Explicit bubble radius `(value) => px`. Overrides the default `minRadius`/`maxRadius` scaling." }, bubbleColor: { type: "MapStyle<T, string>", optional: true, description: "Bubble fill colour \u2014 constant or `(row) => color`. Defaults to the chart blue." }, bubbleBorderColor: { type: "MapStyle<T, string>", optional: true, description: "Bubble border colour \u2014 constant or `(row) => color`. Default: `transparent`." }, bubbleBorderWidth: { type: "MapStyle<T, number>", optional: true, description: "Bubble border width \u2014 constant or `(row) => px`. Default: `0`." }, center: { type: "[number, number]", optional: true, description: "Map center as `[longitude, latitude]`. Defaults to auto-fit." }, zoom: { type: "number", optional: true, description: "Zoom level \u2014 multiplies the auto-fit scale. Default: `1.25`." }, roam: { type: "boolean", optional: true, description: "Enable drag-to-pan and scroll-to-zoom. Default: `false`." }, projection: { type: "MapProjection | null", optional: true, description: "Geographic projection. Defaults to a latitude-clamped Mercator (flat 2D web-map look). Pass another d3-geo projection to override, or `null` for ECharts' raw equirectangular plotting. Use a stable reference (module-level or memoised): a new object each render rebuilds the view and resets a roamed/zoomed map." }, showTooltip: { type: "boolean", optional: true, description: "Show the tooltip. Default: `true`." }, valueFormat: { type: "(value: number) => string", optional: true, description: "Format the value for the default tooltip. Default: `toLocaleString()`." }, tooltipFormatter: { type: "(row: T) => string", optional: true, description: "Override the tooltip content for a row. Returns an HTML string rendered by ECharts' own tooltip. USE WITH CAUTION: the return value is injected as HTML. Escape any user-provided strings to avoid XSS." }, aspectRatio: { type: "number | string", optional: true, description: 'Container aspect ratio as `width / height` (e.g. `1.7` or `"16 / 9"`). The height derives from the rendered width so the map fills the frame with no letterboxing. Defaults to the projected aspect of the displayed window, so the land fits edge-to-edge. Pass `height` to fix a pixel height instead.' }, height: { type: "number", optional: true, description: "Fixed chart height in pixels. Overrides `aspectRatio` when set. Leave unset to size by aspect ratio (the default) so the map fills the container." }, className: { type: "string", optional: true }, isDarkMode: { type: "boolean", optional: true } }, examples: ['<BubbleMap<CfLocation>\n      echarts={echarts}\n      geoJson={geoJson}\n      data={cloudflareLocations}\n      lng="lon"\n      lat="lat"\n      name="city"\n      value={() => 1}\n      bubbleColor="#F6821F"\n      minRadius={8}\n      maxRadius={8}\n      tooltipFormatter={(row) =>\n        `<span style="font-size:12px"><strong>${row.city}</strong><span style="color:var(--text-color-kumo-subtle);margin-left:8px">${row.iata}</span></span>`\n      }\n      isDarkMode={isDarkMode}\n    />', '<BubbleMap<Colo>\n      echarts={echarts}\n      geoJson={geoJson}\n      data={colos}\n      lng="lon"\n      lat="lat"\n      name="city"\n      value="requests"\n      valueFormat={fmt}\n      minRadius={8}\n      isDarkMode={isDarkMode}\n    />', '<BubbleMap<Colo>\n      echarts={echarts}\n      geoJson={geoJson}\n      data={colos2}\n      lng="lon"\n      lat="lat"\n      name="city"\n      value="requests"\n      valueFormat={fmt}\n      isDarkMode={isDarkMode}\n    />'], colors: [] }, Button: { name: "Button", type: "component", description: "Primary action trigger. Supports multiple variants, sizes, shapes, icons, and loading state.", importPath: "@cloudflare/kumo", category: "Action", props: { shape: { type: "enum", optional: true, values: ["base", "square", "circle"], descriptions: { base: "Default rectangular button shape", square: "Square button for icon-only actions", circle: "Circular button for icon-only actions" }, classes: { square: "items-center justify-center p-0", circle: "items-center justify-center p-0 rounded-full" }, default: "base" }, size: { type: "enum", optional: true, values: ["xs", "sm", "base", "lg"], descriptions: { xs: "Extra small button for compact UIs", sm: "Small button for secondary actions", base: "Default button size", lg: "Large button for primary CTAs" }, classes: { xs: "h-5 gap-1 rounded-sm px-1.5 text-xs", sm: "h-6.5 gap-1 rounded-md px-2 text-xs", base: "h-9 gap-1.5 rounded-lg px-3 text-base leading-5", lg: "h-10 gap-2 rounded-lg px-4 text-base leading-5" }, default: "base" }, variant: { type: "enum", optional: true, values: ["primary", "secondary", "ghost", "destructive", "secondary-destructive", "outline"], descriptions: { primary: "High-emphasis button for primary actions", secondary: "Default button style for most actions", ghost: "Minimal button with no background", destructive: "Danger button for destructive actions like delete", "secondary-destructive": "Secondary button with destructive text for less prominent dangerous actions", outline: "Bordered button with transparent background" }, classes: { primary: "relative overflow-hidden bg-kumo-brand !text-white ring ring-(--kumo-button-emphasis-ring) focus:ring-(--kumo-button-emphasis-ring) focus-visible:ring-(--kumo-button-emphasis-ring) active:ring-(--kumo-button-emphasis-ring) disabled:opacity-50", secondary: "bg-kumo-base !text-kumo-default ring not-disabled:hover:bg-kumo-tint disabled:bg-kumo-base/50 disabled:!text-kumo-default/70 ring-kumo-line data-[state=open]:bg-kumo-base", ghost: "text-kumo-default hover:bg-kumo-tint shadow-none", destructive: "relative overflow-hidden bg-kumo-danger !text-white ring ring-(--kumo-button-emphasis-ring) focus:ring-(--kumo-button-emphasis-ring) focus-visible:ring-(--kumo-button-emphasis-ring) active:ring-(--kumo-button-emphasis-ring) disabled:opacity-50", "secondary-destructive": "bg-kumo-base !text-kumo-danger ring not-disabled:hover:!text-kumo-danger not-disabled:hover:ring-kumo-danger/30 disabled:bg-kumo-base/50 disabled:!text-kumo-danger/70 ring-kumo-line data-[state=open]:bg-kumo-base", outline: "bg-transparent text-kumo-default ring ring-kumo-line transition-colors not-disabled:hover:text-kumo-strong not-disabled:hover:ring-kumo-focus/25" }, stateClasses: { primary: { focus: "focus:ring-(--kumo-button-emphasis-ring) focus-visible:ring-(--kumo-button-emphasis-ring)", active: "active:ring-(--kumo-button-emphasis-ring)", disabled: "disabled:opacity-50" }, secondary: { "not-disabled": "not-disabled:hover:bg-kumo-tint", disabled: "disabled:bg-kumo-base/50 disabled:!text-kumo-default/70", "data-state": "data-[state=open]:bg-kumo-base" }, ghost: { hover: "hover:bg-kumo-tint" }, destructive: { focus: "focus:ring-(--kumo-button-emphasis-ring) focus-visible:ring-(--kumo-button-emphasis-ring)", active: "active:ring-(--kumo-button-emphasis-ring)", disabled: "disabled:opacity-50" }, "secondary-destructive": { "not-disabled": "not-disabled:hover:!text-kumo-danger not-disabled:hover:ring-kumo-danger/30", disabled: "disabled:bg-kumo-base/50 disabled:!text-kumo-danger/70", "data-state": "data-[state=open]:bg-kumo-base" }, outline: { "not-disabled": "not-disabled:hover:text-kumo-strong not-disabled:hover:ring-kumo-focus/25" } }, default: "secondary" }, children: { type: "ReactNode", optional: true }, className: { type: "string", optional: true }, icon: { type: "ReactNode", optional: true, description: "Icon from `@phosphor-icons/react` or a React element. Rendered before children." }, loading: { type: "boolean", optional: true, description: "Shows a loading spinner and disables interaction." }, title: { type: "string", optional: true }, id: { type: "string", optional: true }, lang: { type: "string", optional: true }, disabled: { type: "boolean", optional: true }, name: { type: "string", optional: true }, type: { type: "enum", optional: true, values: ["submit", "reset", "button"] }, value: { type: "string | string[] | number", optional: true } }, examples: ['<div className="flex flex-wrap items-center gap-2">\n      <Button variant="secondary">Button</Button>\n      <Button\n        variant="secondary"\n        shape="square"\n        icon={PlusIcon}\n        aria-label="Add"\n      />\n    </div>', '<Button variant="primary">Primary</Button>', '<Button variant="secondary">Secondary</Button>', '<Button variant="ghost">Ghost</Button>', '<Button variant="destructive">Destructive</Button>', '<Button variant="outline">Outline</Button>', '<Button variant="secondary-destructive">Secondary Destructive</Button>', '<div className="flex flex-wrap items-center gap-3">\n      <Button size="xs" variant="secondary">\n        Extra Small\n      </Button>\n      <Button size="sm" variant="secondary">\n        Small\n      </Button>\n      <Button size="base" variant="secondary">\n        Base\n      </Button>\n      <Button size="lg" variant="secondary">\n        Large\n      </Button>\n    </div>', '<Button variant="secondary" icon={PlusIcon}>\n      Create Worker\n    </Button>', '<div className="flex flex-wrap items-center gap-3">\n      <Button\n        variant="secondary"\n        shape="square"\n        icon={PlusIcon}\n        aria-label="Add item"\n      />\n      <Button\n        variant="secondary"\n        shape="circle"\n        icon={PlusIcon}\n        aria-label="Add item"\n      />\n    </div>', '<Button variant="primary" loading>\n      Loading...\n    </Button>', '<Button variant="secondary" disabled>\n      Disabled\n    </Button>', '<Button variant="secondary">Click me</Button>', '<div className="flex flex-wrap items-center gap-3">\n      <Button variant="secondary" title="Create a new Worker">\n        Create Worker\n      </Button>\n      <Button\n        variant="secondary"\n        shape="square"\n        icon={PlusIcon}\n        aria-label="Add item"\n        title="Add item"\n      />\n      <Button\n        variant="secondary"\n        title="You need edit access to create a Worker"\n        disabled\n      >\n        Create Worker\n      </Button>\n    </div>', '<div className="flex flex-wrap items-center gap-3">\n      <LinkButton href="/components/link" variant="secondary">\n        Read Link docs\n      </LinkButton>\n      <LinkButton\n        href="https://developers.cloudflare.com"\n        variant="ghost"\n        icon={ArrowSquareOutIcon}\n        external\n      >\n        Cloudflare Docs\n      </LinkButton>\n    </div>', '<LinkButton\n      href="/components/link"\n      variant="secondary"\n      title="Opens the Link component docs"\n    >\n      Read Link docs\n    </LinkButton>', '<div className="flex flex-wrap items-center gap-3">\n      <LinkButton href="/components/link" variant="secondary" disabled>\n        Disabled link\n      </LinkButton>\n      <LinkButton\n        href="/components/link"\n        variant="secondary"\n        disabled\n        title="You need edit access to continue"\n      >\n        Disabled with tooltip\n      </LinkButton>\n    </div>'], colors: ["bg-kumo-base", "bg-kumo-tint", "ring-kumo-brand", "ring-kumo-danger", "ring-kumo-focus", "ring-kumo-line", "text-kumo-danger", "text-kumo-default", "text-kumo-strong", "text-kumo-subtle"] }, ButtonGroup: { name: "ButtonGroup", type: "component", description: "Joins a small set of tightly-coupled buttons into a single control \u2014 most commonly a **split button**: a primary action next to a dropdown trigger for related, secondary actions.", importPath: "@cloudflare/kumo", category: "Action", props: { className: { type: "string", optional: true, description: "Additional CSS classes merged via `cn()`. Use kumo semantic tokens only." }, id: { type: "string", optional: true }, lang: { type: "string", optional: true }, title: { type: "string", optional: true }, children: { type: "ReactNode", optional: true, description: 'The tightly-coupled controls to join. Typically two `Button`s: a primary action and a dropdown trigger (a "split button").' } }, examples: ['<ButtonGroup aria-label="Deploy">\n      <Button variant="primary">Deploy</Button>\n      <DropdownMenu>\n        <DropdownMenu.Trigger\n          render={\n            <Button\n              variant="primary"\n              shape="square"\n              aria-label="More deploy options"\n            >\n              <CaretDownIcon />\n            </Button>\n          }\n        />\n        <DropdownMenu.Content>\n          <DropdownMenu.Item>Deploy to staging</DropdownMenu.Item>\n          <DropdownMenu.Item>Deploy and tail logs</DropdownMenu.Item>\n          <DropdownMenu.Item>Schedule deploy\u2026</DropdownMenu.Item>\n        </DropdownMenu.Content>\n      </DropdownMenu>\n    </ButtonGroup>', '<ButtonGroup aria-label="Save">\n      <Button variant="secondary">Save</Button>\n      <DropdownMenu>\n        <DropdownMenu.Trigger\n          render={\n            <Button\n              variant="secondary"\n              shape="square"\n              aria-label="More save options"\n            >\n              <CaretDownIcon />\n            </Button>\n          }\n        />\n        <DropdownMenu.Content>\n          <DropdownMenu.Item>Save as draft</DropdownMenu.Item>\n          <DropdownMenu.Item>Save and publish</DropdownMenu.Item>\n          <DropdownMenu.Item>Save a copy\u2026</DropdownMenu.Item>\n        </DropdownMenu.Content>\n      </DropdownMenu>\n    </ButtonGroup>', '<div className="flex flex-wrap items-center gap-4">\n      {sizes.map((size) => (\n        <ButtonGroup key={size} aria-label="Deploy">\n          <Button size={size} variant="primary">\n            Deploy\n          </Button>\n          <DropdownMenu>\n            <DropdownMenu.Trigger\n              render={\n                <Button\n                  size={size}\n                  variant="primary"\n                  shape="square"\n                  aria-label="More deploy options"\n                >\n                  <CaretDownIcon />\n                </Button>\n              }\n            />\n            <DropdownMenu.Content>\n              <DropdownMenu.Item>Deploy to staging</DropdownMenu.Item>\n              <DropdownMenu.Item>Schedule deploy\u2026</DropdownMenu.Item>\n            </DropdownMenu.Content>\n          </DropdownMenu>\n        </ButtonGroup>\n      ))}\n    </div>', '<div className="flex flex-wrap items-center gap-4">\n      {variants.map((variant) => (\n        <ButtonGroup key={variant} aria-label="Deploy">\n          <Button variant={variant} disabled>\n            Deploy\n          </Button>\n          <DropdownMenu>\n            <DropdownMenu.Trigger\n              render={\n                <Button\n                  variant={variant}\n                  shape="square"\n                  aria-label="More deploy options"\n                  disabled\n                >\n                  <CaretDownIcon />\n                </Button>\n              }\n            />\n            <DropdownMenu.Content>\n              <DropdownMenu.Item>Deploy to staging</DropdownMenu.Item>\n            </DropdownMenu.Content>\n          </DropdownMenu>\n        </ButtonGroup>\n      ))}\n      <ButtonGroup aria-label="Deploy">\n        <Button variant="primary">Deploy</Button>\n        <DropdownMenu>\n          <DropdownMenu.Trigger\n            render={\n              <Button\n                variant="primary"\n                shape="square"\n                aria-label="More deploy options"\n                disabled\n              >\n                <CaretDownIcon />\n              </Button>\n            }\n          />\n          <DropdownMenu.Content>\n            <DropdownMenu.Item>Deploy to staging</DropdownMenu.Item>\n          </DropdownMenu.Content>\n        </DropdownMenu>\n      </ButtonGroup>\n    </div>'], colors: [] }, Chart: { name: "Chart", type: "component", description: "Chart \u2014 a low-level wrapper around [Apache ECharts](https://echarts.apache.org).", importPath: "@cloudflare/kumo", category: "Data Visualization", props: { echarts: { type: "typeof echarts", required: true, description: "The ECharts core instance imported by the consumer. Passed in rather than imported directly so the consumer controls which ECharts modules are bundled (tree-shaking)." }, options: { type: "KumoChartOption", required: true, description: "ECharts option object \u2014 passed through to `chart.setOption()`" }, optionUpdateBehavior: { type: "SetOptionOpts", optional: true, description: "Additional options passed as the second argument to `chart.setOption()`. Defaults to `{ notMerge: false, lazyUpdate: true }`." }, className: { type: "string", optional: true, description: "Additional CSS classes applied to the chart container `<div>`" }, isDarkMode: { type: "boolean", optional: true, description: "When `true`, initialises ECharts with its built-in dark theme. Changing this value after mount destroys and re-creates the chart instance." }, height: { type: "number", optional: true, description: "Height of the chart container in pixels. Defaults to `350`." }, aspectRatio: { type: "number | string", optional: true, description: 'Container aspect ratio as `width / height` (e.g. `1.7` or `"16 / 9"`). When set, the height derives from the rendered width via CSS `aspect-ratio` and the `height` prop is ignored \u2014 useful for maps so the canvas matches the map\'s shape and fills the frame with no letterboxing.' } }, examples: ["<Chart\n      echarts={echarts}\n      options={options}\n      height={400}\n      isDarkMode={isDarkMode}\n    />", '<TimeseriesChart\n      echarts={echarts}\n      isDarkMode={isDarkMode}\n      data={data}\n      xAxisName="Time (UTC)"\n      yAxisName="Count"\n    />', '<TimeseriesChart\n      echarts={echarts}\n      isDarkMode={isDarkMode}\n      data={data}\n      xAxisName="Time (UTC)"\n      yAxisName="Requests"\n      yAxisMinInterval={1}\n    />', '<TimeseriesChart\n      echarts={echarts}\n      isDarkMode={isDarkMode}\n      data={data}\n      markers={markers}\n      xAxisName="Time (UTC)"\n      yAxisName="Count"\n    />', '<TimeseriesChart\n      echarts={echarts}\n      isDarkMode={isDarkMode}\n      data={data}\n      thresholds={[\n        {\n          value: 55,\n          label: "Memory limit",\n          color: ChartPalette.semantic("Attention", isDarkMode),\n        },\n      ]}\n      xAxisName="Time (UTC)"\n      yAxisName="Memory (MB)"\n    />', '<TimeseriesChart\n      echarts={echarts}\n      isDarkMode={isDarkMode}\n      data={data}\n      xAxisName="Time (UTC)"\n      yAxisName="Requests"\n      xAxisTickFormat={(timestamp) =>\n        new Intl.DateTimeFormat(undefined, {\n          timeZone: "UTC",\n          hour: "2-digit",\n          minute: "2-digit",\n        }).format(timestamp)\n      }\n      yAxisTickFormat={(value) => {\n        if (value >= 1000) return `${value / 1000}k`;\n        return value.toString();\n      }}\n      tooltipValueFormat={(value) => `${(value / 1000).toFixed(1)}k requests`}\n      tooltipTimestampFormat={(timestamp) =>\n        new Intl.DateTimeFormat(undefined, {\n          timeZone: "UTC",\n          dateStyle: "medium",\n          timeStyle: "medium",\n        }).format(timestamp)\n      }\n    />', "<TimeseriesChart\n      yAxisTickCount={2}\n      echarts={echarts}\n      isDarkMode={isDarkMode}\n      data={data}\n      height={160}\n    />", '<TimeseriesChart\n      echarts={echarts}\n      isDarkMode={isDarkMode}\n      data={data}\n      xAxisName="Time (UTC)"\n      yAxisName="Count"\n      gradient\n    />', '<TimeseriesChart\n      echarts={echarts}\n      isDarkMode={isDarkMode}\n      data={data}\n      xAxisName="Time (UTC)"\n      yAxisName="Mbps"\n      incomplete={{ after: incompleteTimestamp }}\n    />', '<TimeseriesChart\n      echarts={echarts}\n      isDarkMode={isDarkMode}\n      data={data}\n      xAxisName="Time (UTC)"\n      yAxisName="%"\n      onTimeRangeChange={(from, to) => {\n        alert(\n          `Selected range:\\nFrom: ${new Date(from).toLocaleString()}\\nTo: ${new Date(to).toLocaleString()}`,\n        );\n      }}\n    />', "<Chart\n      echarts={echarts}\n      options={options}\n      height={160}\n      isDarkMode={isDarkMode}\n    />", '<div className="space-y-4">\n      <h3 className="text-sm font-medium">Active State</h3>\n\n      <div className="flex flex-wrap gap-4 divide-x divide-kumo-hairline">\n        <ChartLegend.LargeItem\n          name="Requests"\n          color={ChartPalette.semantic("Neutral", isDarkMode)}\n          value="1,234"\n          unit="req/s"\n        />\n        <ChartLegend.LargeItem\n          name="Storage"\n          color={ChartPalette.semantic("Attention", isDarkMode)}\n          value="56"\n          unit="GB"\n        />\n        <ChartLegend.LargeItem\n          name="Warnings"\n          color={ChartPalette.semantic("Warning", isDarkMode)}\n          value="128"\n        />\n      </div>\n\n      <h3 className="mt-12 text-sm font-medium">Inactive State</h3>\n\n      <div className="flex flex-wrap gap-4 divide-x divide-kumo-hairline">\n        <ChartLegend.LargeItem\n          name="Requests"\n          color={ChartPalette.semantic("Neutral", isDarkMode)}\n          value="1,234"\n          unit="req/s"\n          inactive\n        />\n        <ChartLegend.LargeItem\n          name="Storage"\n          color={ChartPalette.semantic("Attention", isDarkMode)}\n          value="56"\n          unit="GB"\n          inactive\n        />\n        <ChartLegend.LargeItem\n          name="Warnings"\n          color={ChartPalette.semantic("Warning", isDarkMode)}\n          value="128"\n          inactive\n        />\n      </div>\n\n      <h3 className="mt-12 text-sm font-medium">Loading state</h3>\n\n      <div className="flex flex-wrap gap-4 divide-x divide-kumo-hairline">\n        <ChartLegend.LargeItem loading />\n      </div>\n    </div>', '<div className="space-y-4">\n      <h3 className="text-sm font-medium">Active State</h3>\n      <div className="flex flex-wrap gap-4">\n        <ChartLegend.SmallItem\n          name="Requests"\n          color={ChartPalette.semantic("Neutral", isDarkMode)}\n          value="1,234"\n          unit="req/s"\n        />\n        <ChartLegend.SmallItem\n          name="Storage"\n          color={ChartPalette.semantic("Attention", isDarkMode)}\n          value="56"\n          unit="GB"\n        />\n        <ChartLegend.SmallItem\n          name="Warnings"\n          color={ChartPalette.semantic("Warning", isDarkMode)}\n          value="128"\n        />\n      </div>\n\n      <h3 className="mt-12 text-sm font-medium">Inactive State</h3>\n      <div className="flex flex-wrap gap-4">\n        <ChartLegend.SmallItem\n          name="Requests"\n          color={ChartPalette.semantic("Neutral", isDarkMode)}\n          value="1,234"\n          unit="req/s"\n          inactive\n        />\n        <ChartLegend.SmallItem\n          name="Storage"\n          color={ChartPalette.semantic("Attention", isDarkMode)}\n          value="56"\n          unit="GB"\n          inactive\n        />\n        <ChartLegend.SmallItem\n          name="Warnings"\n          color={ChartPalette.semantic("Warning", isDarkMode)}\n          value="128"\n          inactive\n        />\n      </div>\n\n      <h3 className="mt-12 text-sm font-medium">Loading state</h3>\n\n      <div className="flex flex-wrap gap-4">\n        <ChartLegend.SmallItem loading />\n      </div>\n    </div>', '<TimeseriesChart\n      echarts={echarts}\n      isDarkMode={isDarkMode}\n      type="bar"\n      data={data}\n      xAxisName="Time (UTC)"\n      yAxisName="Count"\n      tooltipValueFormat={(r) => r.toFixed(2)}\n    />', '<div className="flex w-full flex-1 flex-col">\n      <TimeseriesChart\n        echarts={echarts}\n        isDarkMode={isDarkMode}\n        xAxisName="Time (UTC)"\n        yAxisName="Count"\n        data={[]}\n        loading\n      />\n    </div>', '<div className="flex w-full flex-1 flex-col">\n      <TimeseriesChart\n        echarts={echarts}\n        isDarkMode={isDarkMode}\n        type="bar"\n        xAxisName="Time (UTC)"\n        yAxisName="Count"\n        data={[]}\n        loading\n      />\n    </div>', '<div className="flex w-full flex-1 flex-col gap-3">\n      <div className="flex items-center justify-between">\n        <div className="flex flex-wrap gap-4">\n          {data.map((series) => (\n            <ChartLegend.SmallItem\n              loading={loading}\n              key={series.name}\n              name={series.name}\n              color={series.color}\n              value={Math.round(series.data.at(-1)?.[1] ?? 0).toLocaleString()}\n            />\n          ))}\n        </div>\n        <Switch\n          label="Loading"\n          checked={loading}\n          onCheckedChange={setLoading}\n        />\n      </div>\n      <TimeseriesChart\n        echarts={echarts}\n        isDarkMode={isDarkMode}\n        xAxisName="Time (UTC)"\n        yAxisName="Count"\n        data={loading ? [] : data}\n        loading={loading}\n      />\n    </div>', '<LayerCard>\n      <LayerCard.Secondary>Read latency</LayerCard.Secondary>\n      <LayerCard.Primary>\n        <div className="mb-2 flex gap-4 divide-x divide-kumo-hairline px-2">\n          <ChartLegend.LargeItem\n            name="P99"\n            color={ChartPalette.semantic("Attention", isDarkMode)}\n            value="124"\n            unit="ms"\n          />\n          <ChartLegend.LargeItem\n            name="P95"\n            color={ChartPalette.semantic("Warning", isDarkMode)}\n            value="76"\n            unit="ms"\n          />\n          <ChartLegend.LargeItem\n            name="P75"\n            color={ChartPalette.semantic("Neutral", isDarkMode)}\n            value="32"\n            unit="ms"\n          />\n          <ChartLegend.LargeItem\n            name="P50"\n            color={ChartPalette.semantic("Neutral", isDarkMode)}\n            value="10"\n            unit="ms"\n          />\n        </div>\n        <TimeseriesChart\n          xAxisName="Time (UTC)"\n          echarts={echarts}\n          isDarkMode={isDarkMode}\n          data={data}\n          height={300}\n          tooltipFooter="Percentiles use a five-minute rolling window."\n        />\n      </LayerCard.Primary>\n    </LayerCard>', '<LayerCard>\n      <LayerCard.Secondary>Read latency</LayerCard.Secondary>\n      <LayerCard.Primary>\n        <div className="mb-2 flex divide-x divide-kumo-line px-2">\n          {series.map((s) => (\n            <ChartLegend.LargeItem\n              key={s.name}\n              name={s.name}\n              color={s.color}\n              value={s.value}\n              unit={s.unit}\n              inactive={hoveredSeries !== null && hoveredSeries !== s.name}\n              onPointerEnter={() => {\n                setHoveredSeries(s.name);\n                chartRef.current?.dispatchAction({\n                  type: "highlight",\n                  seriesName: s.name,\n                });\n              }}\n              onPointerLeave={() => {\n                setHoveredSeries(null);\n                chartRef.current?.dispatchAction({\n                  type: "downplay",\n                  seriesName: s.name,\n                });\n              }}\n              className="not-first:pl-4"\n            />\n          ))}\n        </div>\n        <TimeseriesChart\n          ref={chartRef}\n          xAxisName="Time (UTC)"\n          echarts={echarts}\n          isDarkMode={isDarkMode}\n          data={data}\n          height={300}\n        />\n      </LayerCard.Primary>\n    </LayerCard>', '<LayerCard>\n      <LayerCard.Secondary>Read latency</LayerCard.Secondary>\n      <LayerCard.Primary>\n        <div className="mb-2 flex divide-x divide-kumo-line px-2">\n          {series.map((s) => (\n            <ChartLegend.LargeItem\n              key={s.name}\n              name={s.name}\n              color={s.color}\n              value={s.value}\n              unit={s.unit}\n              inactive={hiddenSeries[s.name] ?? false}\n              onClick={() => handleClick(s.name)}\n              className="not-first:pl-4"\n            />\n          ))}\n        </div>\n        <TimeseriesChart\n          ref={chartRef}\n          xAxisName="Time (UTC)"\n          echarts={echarts}\n          isDarkMode={isDarkMode}\n          data={data}\n          height={300}\n          enableLegendSelection\n        />\n      </LayerCard.Primary>\n    </LayerCard>', "<Chart\n      echarts={echarts}\n      options={options}\n      height={400}\n      isDarkMode={isDarkMode}\n    />", '<div className="flex w-full flex-col gap-4">\n      <Select\n        label="Tooltip follow cursor"\n        value={selected}\n        onValueChange={(v) => {\n          if (v) setSelected(v);\n        }}\n        renderValue={(v) => v.label}\n      >\n        {FOLLOW_CURSOR_OPTIONS.map((opt) => (\n          <Select.Option key={opt.value} value={opt}>\n            {opt.label}\n          </Select.Option>\n        ))}\n      </Select>\n      <TimeseriesChart\n        echarts={echarts}\n        isDarkMode={isDarkMode}\n        data={data}\n        xAxisName="Time (UTC)"\n        yAxisName="Latency (ms)"\n        tooltipFollowCursor={selected.value}\n      />\n    </div>', '<div\n      ref={boundaryRef}\n      className="w-full overflow-auto rounded-lg border border-kumo-line"\n      style={{ height: 300 }}\n    >\n      <TimeseriesChart\n        echarts={echarts}\n        isDarkMode={isDarkMode}\n        data={data}\n        xAxisName="Time (UTC)"\n        yAxisName="Count"\n        height={280}\n        tooltipBoundary={boundary ?? undefined}\n      />\n    </div>'], colors: [] }, Checkbox: { name: "Checkbox", type: "component", description: "Checkbox component", importPath: "@cloudflare/kumo", category: "Input", props: { variant: { type: "enum", optional: true, description: 'Visual variant: "default" or "error" for validation failures (visual only, no error text)', values: ["default", "error"], descriptions: { default: "Default checkbox appearance", error: "Error state for validation failures" }, classes: { default: "[&:focus-within>span]:ring-kumo-focus [&:hover>span]:ring-kumo-hairline", error: "[&>span]:ring-kumo-danger" }, stateClasses: { default: { focus: "[&:focus-within>span]:ring-kumo-focus", hover: "[&:hover>span]:ring-kumo-hairline" } }, default: "default" }, label: { type: "ReactNode", optional: true, description: "Label content for the checkbox (enables built-in Field wrapper) - can be a string or any React node" }, labelTooltip: { type: "ReactNode", optional: true, description: "Tooltip content to display next to the label via an info icon" }, controlFirst: { type: "boolean", optional: true, description: "When true (default), checkbox appears before label. When false, label appears before checkbox." }, checked: { type: "boolean", optional: true, description: "Whether the checkbox is checked (controlled)" }, indeterminate: { type: "boolean", optional: true, description: "Whether the checkbox is in indeterminate state" }, disabled: { type: "boolean", optional: true, description: "Whether the checkbox is disabled" }, name: { type: "string", optional: true, description: "Name for form submission" }, required: { type: "boolean", optional: true, description: 'Whether the checkbox must be checked before the form submits. When explicitly `false`, shows "(optional)" text after the label.' }, className: { type: "string", optional: true, description: "Additional class name" }, id: { type: "string", optional: true, description: "The id of the input element." }, inputRef: { type: "React.Ref<HTMLInputElement>", optional: true, description: "A ref to access the hidden `<input>` element." }, readOnly: { type: "boolean", optional: true, description: "Whether the user should be unable to tick or untick the checkbox." }, uncheckedValue: { type: "string", optional: true, description: "The value submitted with the form when the checkbox is unchecked. By default, unchecked checkboxes do not submit any value, matching native checkbox behavior." }, value: { type: "string", optional: true, description: 'The checkbox\'s value. Identifies it within a [Checkbox Group](https://base-ui.com/react/components/checkbox-group), falling back to `name` when omitted. When submitting a form, a checked box submits `value`; with no `value`, it submits the native "on".' } }, examples: ['<Checkbox\n      label="Accept terms and conditions"\n      checked={checked}\n      onCheckedChange={setChecked}\n    />', '<Checkbox\n      label="Enable notifications"\n      checked={checked}\n      onCheckedChange={setChecked}\n    />', '<Checkbox label="I agree" checked={checked} onCheckedChange={setChecked} />', '<Checkbox\n      label="Select all"\n      indeterminate={indeterminate}\n      onCheckedChange={setIndeterminate}\n    />', '<Checkbox\n      label="Remember me"\n      controlFirst={false}\n      checked={checked}\n      onCheckedChange={setChecked}\n    />', '<Checkbox label="Disabled option" disabled />', '<Checkbox label="Invalid option" variant="error" />', `<Checkbox.Group
      legend="Email preferences"
      description="Choose how you'd like to receive updates"
      value={preferences}
      onValueChange={setPreferences}
    >
      <Checkbox.Item value="email" label="Email notifications" />
      <Checkbox.Item value="sms" label="SMS notifications" />
      <Checkbox.Item value="push" label="Push notifications" />
    </Checkbox.Group>`, '<Checkbox.Group value={preferences} onValueChange={setPreferences}>\n      <Checkbox.Legend className="sr-only">\n        Notification preferences\n      </Checkbox.Legend>\n      <Checkbox.Item value="email" label="Email notifications" />\n      <Checkbox.Item value="sms" label="SMS notifications" />\n      <Checkbox.Item value="push" label="Push notifications" />\n    </Checkbox.Group>', '<Checkbox.Group value={preferences} onValueChange={setPreferences}>\n      <Checkbox.Legend className="text-sm font-normal text-kumo-subtle">\n        Notification preferences\n      </Checkbox.Legend>\n      <Checkbox.Item value="email" label="Email notifications" />\n      <Checkbox.Item value="sms" label="SMS notifications" />\n      <Checkbox.Item value="push" label="Push notifications" />\n    </Checkbox.Group>', '<Checkbox.Group\n      legend="Required preferences"\n      error="Please select at least one notification method"\n      value={[]}\n      onValueChange={() => {}}\n    >\n      <Checkbox.Item value="email" label="Email" variant="error" />\n      <Checkbox.Item value="sms" label="SMS" variant="error" />\n    </Checkbox.Group>', '<Checkbox.Group\n      legend="Where should this profile scan?"\n      appearance="card"\n      value={products}\n      onValueChange={setProducts}\n    >\n      <Checkbox.Item\n        value="gateway"\n        label="Web traffic"\n        description="Uploads and downloads through Gateway HTTP policies."\n      />\n      <Checkbox.Item\n        value="ai"\n        label="AI prompts"\n        description="Prompts sent to AI apps, and the responses they return."\n      />\n      <Checkbox.Item\n        value="casb"\n        label="SaaS and cloud storage"\n        description="Files stored in connected apps and cloud accounts."\n      />\n      <Checkbox.Item\n        value="email"\n        label="Outbound email"\n        description="Email leaving your organization."\n      />\n    </Checkbox.Group>', '<Checkbox.Group\n      legend="Where should this profile scan?"\n      appearance="card"\n      orientation="horizontal"\n      value={products}\n      onValueChange={setProducts}\n    >\n      <Checkbox.Item\n        value="gateway"\n        label="Web traffic"\n        description="Uploads and downloads through Gateway HTTP policies."\n      />\n      <Checkbox.Item\n        value="ai"\n        label="AI prompts"\n        description="Prompts sent to AI apps, and the responses they return."\n      />\n      <Checkbox.Item\n        value="casb"\n        label="SaaS and cloud storage"\n        description="Files stored in connected apps and cloud accounts."\n      />\n      <Checkbox.Item\n        value="email"\n        label="Outbound email"\n        description="Email leaving your organization."\n      />\n    </Checkbox.Group>'], colors: ["bg-kumo-base", "bg-kumo-contrast", "bg-kumo-elevated", "bg-kumo-tint", "border-kumo-danger", "border-kumo-hairline", "border-kumo-interact", "border-kumo-line", "ring-kumo-brand", "ring-kumo-contrast", "ring-kumo-danger", "ring-kumo-focus", "ring-kumo-hairline", "ring-kumo-line", "text-kumo-danger", "text-kumo-default", "text-kumo-inverse", "text-kumo-subtle"], subComponents: { Item: { name: "Item", description: "Item sub-component", props: {} }, Group: { name: "Group", description: "Group sub-component", props: { legend: { type: "string", optional: true, description: "Legend text for the group. For more control over legend styling, omit this prop and use `<Checkbox.Legend>` as a child instead." }, children: { type: "ReactNode", required: true, description: "Child Checkbox.Item components (and optionally a Checkbox.Legend)" }, error: { type: "string", optional: true, description: "Error message for the group (only appears in groups, not single checkboxes)" }, description: { type: "ReactNode", optional: true, description: "Helper text for the group" }, value: { type: "string[]", optional: true, description: "Values of checkboxes that should be checked (controlled)" }, allValues: { type: "string[]", optional: true, description: "All possible checkbox values (required for parent checkbox pattern)" }, disabled: { type: "boolean", optional: true, description: "Whether all checkboxes in the group are disabled" }, orientation: { type: '"vertical" | "horizontal"', optional: true, description: "Layout direction of the checkbox items" }, appearance: { type: "KumoCheckboxAppearance", optional: true, description: 'Visual appearance applied to all Checkbox.Item children. - `"default"` \u2014 Standard inline checkbox items - `"card"` \u2014 Choice card with border, padding, and highlighted selection state Individual items can override this with their own `appearance` prop.' }, controlFirst: { type: "boolean", optional: true, description: "When true, checkbox appears before label. When false, label appears before checkbox. Defaults to true for default appearance and false for card appearance." }, className: { type: "string", optional: true, description: "Additional CSS classes" } } }, Legend: { name: "Legend", description: "Legend sub-component", props: { children: { type: "ReactNode", required: true, description: "Legend content" }, className: { type: "string", optional: true, description: 'Additional CSS classes (e.g. "sr-only" to visually hide the legend)' } } } }, styling: { dimensions: "h-4 w-4", borderRadius: "rounded-sm", baseTokens: ["bg-kumo-base", "ring-kumo-line"], states: { checked: ["bg-kumo-contrast", "text-kumo-inverse"], indeterminate: ["bg-kumo-contrast", "text-kumo-inverse"], error: ["ring-kumo-danger"], hover: ["ring-kumo-hairline"], focus: ["ring-kumo-hairline"], disabled: ["opacity-50", "cursor-not-allowed"] }, icons: [{ name: "ph-check", state: "checked", size: 12 }, { name: "ph-minus", state: "indeterminate", size: 12 }] } }, ChoroplethMap: { name: "ChoroplethMap", type: "component", description: "ChoroplethMap component", importPath: "@cloudflare/kumo", category: "Data Visualization", props: { echarts: { type: "typeof echarts", required: true, description: "The ECharts core instance imported by the consumer (passed in for tree-shaking). Requires `MapChart`, `VisualMapComponent`, `TooltipComponent`, and a renderer registered via `echarts.use([...])`." }, geoJson: { type: "MapGeoJson", required: true, description: "GeoJSON `FeatureCollection` whose regions are shaded by value." }, mapName: { type: "string", optional: true, description: "Optional stable ECharts map registry name. Set this when the same GeoJSON is parsed into new object instances across mounts and should reuse one global ECharts registration." }, data: { type: "T[]", required: true, description: "Raw data rows. The region key and value are read via the accessors below." }, name: { type: "MapAccessor<T, string>", required: true, description: "Region-key accessor (key of `T` or `(row) => string`). Each row is joined to a GeoJSON feature whose `nameProperty` equals this value." }, value: { type: "MapAccessor<T, number>", required: true, description: "Value accessor \u2014 drives the region's fill colour." }, nameProperty: { type: "string", optional: true, description: 'GeoJSON feature property to join on. Default: `"name"`. Real-world data is often more reliably matched on an ISO-code property (e.g. `"iso_a2"`).' }, colorRange: { type: "string[]", optional: true, description: "Sequential colour ramp (low \u2192 high). Defaults to the Kumo choropleth blues, tuned to stay distinct from the no-data fill. Distributed across the continuous gradient." }, noDataColor: { type: "string", optional: true, description: "Fill for regions with no matching data row. Defaults to the neutral land grey." }, showLegend: { type: "boolean", optional: true, description: "Show the visualMap colour legend. Default: `false`." }, showTooltip: { type: "boolean", optional: true, description: "Show the tooltip. Default: `true`." }, valueFormat: { type: "(value: number) => string", optional: true, description: "Format the value for the default tooltip. Default: `toLocaleString()`." }, tooltipFormatter: { type: "(row: T) => string", optional: true, description: "Override the tooltip content for a row. Returns an HTML string rendered by ECharts' own tooltip. USE WITH CAUTION: the return value is injected as HTML. Escape any user-provided strings to avoid XSS." }, center: { type: "[number, number]", optional: true, description: "Map center as `[longitude, latitude]`. Defaults to auto-fit." }, zoom: { type: "number", optional: true, description: "Zoom level \u2014 multiplies the auto-fit scale. Default: `1.25`." }, roam: { type: "boolean", optional: true, description: "Enable drag-to-pan and scroll-to-zoom. Default: `false`." }, projection: { type: "MapProjection | null", optional: true, description: "Geographic projection. Defaults to a latitude-clamped Mercator (flat 2D web-map look). Pass another d3-geo projection to override, or `null` for ECharts' raw equirectangular plotting. Use a stable reference (module-level or memoised): a new object each render rebuilds the view and resets a roamed/zoomed map." }, aspectRatio: { type: "number | string", optional: true, description: 'Container aspect ratio as `width / height` (e.g. `1.7` or `"16 / 9"`). The height derives from the rendered width so the map fills the frame with no letterboxing. Defaults to the projected aspect of the displayed window, so the regions fit edge-to-edge. Pass `height` to fix a pixel height instead.' }, height: { type: "number", optional: true, description: "Fixed chart height in pixels. Overrides `aspectRatio` when set. Leave unset to size by aspect ratio (the default) so the map fills the container." }, className: { type: "string", optional: true }, isDarkMode: { type: "boolean", optional: true } }, examples: ['<ChoroplethMap<CountryTraffic>\n      echarts={echarts}\n      geoJson={geoJson}\n      data={countries}\n      name="country"\n      value="requests"\n      valueFormat={fmt}\n      isDarkMode={isDarkMode}\n    />'], colors: [] }, ClipboardText: { name: "ClipboardText", type: "component", description: "Read-only text field with a one-click copy-to-clipboard button.", importPath: "@cloudflare/kumo", category: "Action", props: { size: { type: "enum", optional: true, description: 'Size of the clipboard text field.\n- `"sm"` \u2014 Small clipboard text for compact UIs\n- `"base"` \u2014 Default clipboard text size\n- `"lg"` \u2014 Large clipboard text for prominent display', values: ["sm", "base", "lg"], descriptions: { sm: "Small clipboard text for compact UIs", base: "Default clipboard text size", lg: "Large clipboard text for prominent display" }, classes: { sm: "text-xs", base: "text-sm", lg: "text-sm" }, default: "lg" }, text: { type: "string", required: true, description: "The text to display and copy to clipboard." }, textToCopy: { type: "string", optional: true, description: "If provided, this text will be copied to clipboard instead of the `text` prop." }, masked: { type: "boolean", optional: true, description: "Masks the text initially and adds a control to reveal or hide it." }, className: { type: "string", optional: true, description: "Additional CSS classes merged via `cn()`." }, tooltip: { type: "object", optional: true, description: "Tooltip config. Shows tooltip on hover, anchored toast on click." }, labels: { type: "object", optional: true, description: "Accessible labels for i18n." } }, examples: ['<ClipboardText text="0c239dd2" />', '<ClipboardText text="abc123" />', '<ClipboardText text="sk_live_51H8..." />', '<div className="w-full max-w-xs">\n      <ClipboardText className="w-full" text="sk_live_51H8_abc123" masked />\n    </div>', '<ClipboardText\n      text="sk_live_***********"\n      textToCopy="sk_live_51H8_abc123"\n    />', '<ClipboardText text="https://example.com/very/long/url/path" />', '<ClipboardText\n      text="npx kumo add button"\n      tooltip={{ text: "Copy", copiedText: "Copied!", side: "top" }}\n    />'], colors: ["bg-kumo-base", "border-kumo-line", "outline-kumo-line", "ring-kumo-brand", "ring-kumo-focus", "text-kumo-default"], styling: { baseTokens: ["bg-kumo-base", "text-kumo-default", "ring-kumo-line", "border-kumo-fill"], states: { input: ["bg-kumo-control", "text-kumo-default", "ring-kumo-line"], text: ["bg-kumo-base", "font-mono"], button: ["border-kumo-fill"] }, inputStyles: { base: "bg-kumo-control text-kumo-default ring ring-kumo-line", sizes: { xs: "h-5 gap-1 rounded-sm px-1.5 text-xs", sm: "h-6.5 gap-1 rounded-md px-2 text-xs", base: "h-9 gap-1.5 rounded-lg px-3 text-base", lg: "h-10 gap-2 rounded-lg px-4 text-base" } }, sizeVariants: { sm: { height: 26, classes: "text-xs", buttonSize: "sm", dimensions: { paddingX: 8, gap: 1, borderRadius: 6, fontSize: 12 } }, base: { height: 36, classes: "text-sm", buttonSize: "base", dimensions: { paddingX: 12, gap: 6, borderRadius: 8, fontSize: 14 } }, lg: { height: 40, classes: "text-sm", buttonSize: "lg", dimensions: { paddingX: 16, gap: 8, borderRadius: 8, fontSize: 14 } } }, icons: [{ name: "ph-clipboard", state: "default", size: 16 }, { name: "ph-check", state: "copied", size: 16 }] } }, CloudflareLogo: { name: "CloudflareLogo", type: "component", description: "Cloudflare logo component.", importPath: "@cloudflare/kumo", category: "Display", props: { color: { type: "enum", optional: true, description: "Color scheme: brand colors, solid black, or solid white for dark backgrounds.", values: ["color", "black", "white"], descriptions: { color: "Brand colors (orange/yellow gradient cloud, dark gray text)", black: "Solid black logo", white: "Solid white logo (for dark backgrounds)" }, default: "color" }, variant: { type: "enum", optional: true, description: "Show the cloud icon alone or with the Cloudflare wordmark below it.", values: ["glyph", "full"], descriptions: { glyph: "Cloud glyph only (logomark)", full: "Full logo with cloud glyph and wordmark stacked" }, default: "full" } }, examples: ['<CloudflareLogo className="w-72" />', '<CloudflareLogo variant="glyph" className="w-24" />', '<div className="flex flex-wrap items-center gap-8">\n      <CloudflareLogo className="w-28" color="color" />\n      <div className="rounded-lg bg-white p-4">\n        <CloudflareLogo className="w-28" color="black" />\n      </div>\n      <div className="rounded-lg bg-black p-4">\n        <CloudflareLogo className="w-28" color="white" />\n      </div>\n    </div>', '<div className="flex flex-wrap items-center gap-8">\n      <CloudflareLogo variant="glyph" className="w-12" color="color" />\n      <div className="rounded-lg bg-white p-4">\n        <CloudflareLogo variant="glyph" className="w-12" color="black" />\n      </div>\n      <div className="rounded-lg bg-black p-4">\n        <CloudflareLogo variant="glyph" className="w-12" color="white" />\n      </div>\n    </div>', '<div className="flex flex-wrap items-end gap-6">\n      <CloudflareLogo className="w-20" />\n      <CloudflareLogo className="w-28" />\n      <CloudflareLogo className="w-44" />\n    </div>', '<div className="flex items-center gap-4">\n      <DropdownMenu>\n        <DropdownMenu.Trigger>\n          <button\n            type="button"\n            className="flex items-center gap-2 rounded-lg bg-black px-4 py-3 text-white transition-opacity hover:opacity-80"\n          >\n            <CloudflareLogo variant="glyph" color="white" className="w-8" />\n            <span className="font-medium">Logo</span>\n          </button>\n        </DropdownMenu.Trigger>\n        <DropdownMenu.Content>\n          <DropdownMenu.Item\n            icon={CloudIcon}\n            onClick={() =>\n              copyToClipboard(\n                generateCloudflareLogoSvg({ variant: "glyph" }),\n                "glyph",\n              )\n            }\n          >\n            {copied === "glyph" ? "Copied!" : "Copy logo as SVG"}\n          </DropdownMenu.Item>\n          <DropdownMenu.Item\n            icon={CodeIcon}\n            onClick={() =>\n              copyToClipboard(\n                generateCloudflareLogoSvg({ variant: "full" }),\n                "full",\n              )\n            }\n          >\n            {copied === "full" ? "Copied!" : "Copy full logo as SVG"}\n          </DropdownMenu.Item>\n          <DropdownMenu.Item\n            icon={DownloadSimpleIcon}\n            onClick={() =>\n              window.open(\n                "https://www.cloudflare.com/press-kit/",\n                "_blank",\n                "noopener",\n              )\n            }\n          >\n            Download brand assets\n          </DropdownMenu.Item>\n          <DropdownMenu.Separator />\n          <DropdownMenu.Item\n            icon={ArrowSquareOutIcon}\n            onClick={() =>\n              window.open(\n                "https://www.cloudflare.com/brand-assets/",\n                "_blank",\n                "noopener",\n              )\n            }\n          >\n            Visit brand guidelines\n          </DropdownMenu.Item>\n        </DropdownMenu.Content>\n      </DropdownMenu>\n\n      <span className="text-sm text-kumo-subtle">\n        Click to open the brand assets menu\n      </span>\n    </div>', "<PoweredByCloudflare />", '<div className="flex flex-wrap items-center gap-4">\n      <PoweredByCloudflare />\n      <PoweredByCloudflare color="black" />\n      <div className="rounded-lg bg-black p-3">\n        <PoweredByCloudflare color="white" />\n      </div>\n    </div>', '<footer className="flex w-full items-center justify-between rounded-lg border border-kumo-hairline bg-kumo-elevated px-6 py-4">\n      <span className="text-sm text-kumo-subtle">\n        &copy; 2026 Your Company. All rights reserved.\n      </span>\n      <PoweredByCloudflare />\n    </footer>'], colors: ["bg-kumo-base", "ring-kumo-hairline", "text-kumo-default"] }, Code: { name: "Code", type: "component", description: "Deprecated: use `CodeHighlighted` from `@cloudflare/kumo/code` instead of `Code`, `Code.Block`, or `CodeBlock`.", importPath: "@cloudflare/kumo", category: "Display", props: { lang: { type: "enum", optional: true, description: 'Language hint for the code content.\n- `"ts"` \u2014 TypeScript code\n- `"tsx"` \u2014 TypeScript JSX code\n- `"jsonc"` \u2014 JSON with comments\n- `"bash"` \u2014 Shell/Bash commands\n- `"css"` \u2014 CSS styles', values: ["ts", "tsx", "jsonc", "bash", "css"], descriptions: { ts: "TypeScript code", tsx: "TypeScript JSX code", jsonc: "JSON with comments", bash: "Shell/Bash commands", css: "CSS styles" }, default: "ts" }, code: { type: "string", required: true, description: "The code string to display." }, values: { type: "Record<string, { value: string; highlight?: boolean }>", optional: true, description: "Template values for `{{key}}` interpolation. Values with `highlight: true` are visually emphasized." }, className: { type: "string", optional: true, description: "Additional CSS classes merged via `cn()`." } }, examples: [], colors: ["bg-kumo-base", "border-kumo-fill", "text-kumo-subtle"], subComponents: { Block: { name: "Block", description: "Block sub-component", props: { code: { type: "string", required: true, description: "The code string to display." }, lang: { type: "CodeLang", optional: true, description: "Language hint for the code content." } } } }, styling: { baseTokens: ["text-kumo-subtle"], typography: { fontFamily: "font-mono", fontSize: "text-sm", lineHeight: "leading-[20px]" }, dimensions: { margin: "m-0", padding: "p-0", width: "w-auto" }, appearance: { borderRadius: "rounded-none", border: "border-none", background: "bg-transparent" } } }, Collapsible: { name: "Collapsible", type: "component", description: "Collapsible \u2014 a composable disclosure component for showing/hiding content.", importPath: "@cloudflare/kumo", category: "Display", props: { className: { type: "string", optional: true, description: "Additional CSS classes" }, onOpenChange: { type: "(open: boolean) => void", description: "Callback when collapsed state changes" } }, examples: [`<div className="w-full">
      <Collapsible.Root open={isOpen} onOpenChange={setIsOpen}>
        <Collapsible.DefaultTrigger>What is Kumo?</Collapsible.DefaultTrigger>
        <Collapsible.DefaultPanel>
          <Text>Kumo is Cloudflare's new design system.</Text>
        </Collapsible.DefaultPanel>
      </Collapsible.Root>
    </div>`, `<div className="w-full">
      <Collapsible.Root open={isOpen} onOpenChange={setIsOpen}>
        <Collapsible.DefaultTrigger>What is Kumo?</Collapsible.DefaultTrigger>
        <Collapsible.DefaultPanel>
          <Text>Kumo is Cloudflare's new design system.</Text>
        </Collapsible.DefaultPanel>
      </Collapsible.Root>
    </div>`, `<div className="w-full space-y-2">
      <Collapsible.Root open={open1} onOpenChange={setOpen1}>
        <Collapsible.DefaultTrigger>What is Kumo?</Collapsible.DefaultTrigger>
        <Collapsible.DefaultPanel>
          <Text>Kumo is Cloudflare's new design system.</Text>
        </Collapsible.DefaultPanel>
      </Collapsible.Root>
      <Collapsible.Root open={open2} onOpenChange={setOpen2}>
        <Collapsible.DefaultTrigger>
          How do I use it?
        </Collapsible.DefaultTrigger>
        <Collapsible.DefaultPanel>
          <Text>Install the components and import them into your project.</Text>
        </Collapsible.DefaultPanel>
      </Collapsible.Root>
      <Collapsible.Root open={open3} onOpenChange={setOpen3}>
        <Collapsible.DefaultTrigger>
          Is it open source?
        </Collapsible.DefaultTrigger>
        <Collapsible.DefaultPanel>
          <Text>Check the repository for license information.</Text>
        </Collapsible.DefaultPanel>
      </Collapsible.Root>
    </div>`, '<div className="w-full">\n      <Collapsible.Root open={isOpen} onOpenChange={setIsOpen}>\n        <Collapsible.Trigger render={<Button variant="secondary" size="sm" />}>\n          {isOpen ? "Hide details" : "Show details"}\n        </Collapsible.Trigger>\n        <Collapsible.Panel className="mt-3 rounded-lg bg-kumo-tint p-4">\n          <Text>\n            This panel uses custom styling instead of the default border-left\n            accent.\n          </Text>\n        </Collapsible.Panel>\n      </Collapsible.Root>\n    </div>', '<div className="w-full space-y-4">\n      <Collapsible.Root open={isOpen} onOpenChange={setIsOpen}>\n        <Collapsible.DefaultTrigger>Edit details</Collapsible.DefaultTrigger>\n        <Collapsible.DefaultPanel keepMounted>\n          <Text>\n            Type something below, then collapse and re-open \u2014 your input is\n            preserved because the panel stays mounted.\n          </Text>\n          <Input label="Name" placeholder="Type here\u2026" />\n        </Collapsible.DefaultPanel>\n      </Collapsible.Root>\n    </div>', '<div className="w-full">\n      <Collapsible.Root open={isOpen} onOpenChange={setIsOpen}>\n        <Collapsible.DefaultTrigger>\n          Contact settings\n        </Collapsible.DefaultTrigger>\n        <Collapsible.DefaultPanel>\n          <form\n            className="flex max-w-sm flex-col gap-4"\n            onSubmit={(event) => event.preventDefault()}\n          >\n            <Input label="Email" placeholder="user@example.com" type="email" />\n            <Input label="Team name" placeholder="Design engineering" />\n            <Button type="submit">Save settings</Button>\n          </form>\n        </Collapsible.DefaultPanel>\n      </Collapsible.Root>\n    </div>', '<div className="w-full space-y-2">\n      {items.map((item, i) => (\n        <Collapsible.Root\n          key={i}\n          open={activeIndex === i}\n          onOpenChange={(open) => setActiveIndex(open ? i : null)}\n        >\n          <Collapsible.DefaultTrigger>{item.title}</Collapsible.DefaultTrigger>\n          <Collapsible.DefaultPanel>\n            <Text>{item.content}</Text>\n          </Collapsible.DefaultPanel>\n        </Collapsible.Root>\n      ))}\n    </div>'], colors: ["border-kumo-fill", "text-kumo-default"], subComponents: { Root: { name: "Root", description: "Root sub-component", props: { className: { type: "string", optional: true, description: "Additional CSS classes" } } }, Trigger: { name: "Trigger", description: "Trigger sub-component", props: { className: { type: "string", optional: true, description: "Additional CSS classes" } } }, Panel: { name: "Panel", description: "Panel sub-component", props: { className: { type: "string", optional: true, description: "Additional CSS classes" } } }, DefaultTrigger: { name: "DefaultTrigger", description: "DefaultTrigger sub-component", props: { children: { type: "ReactNode", required: true, description: "Label text displayed in the trigger" }, className: { type: "string", optional: true, description: "Additional CSS classes" } } }, DefaultPanel: { name: "DefaultPanel", description: "DefaultPanel sub-component", props: { children: { type: "ReactNode", required: true, description: "Panel content" }, className: { type: "string", optional: true, description: "Additional CSS classes" } } } } }, Combobox: { name: "Combobox", type: "component", description: "Combobox \u2014 autocomplete input with filterable dropdown list.", importPath: "@cloudflare/kumo", category: "Input", props: { size: { type: "enum", optional: true, description: 'Size of the combobox trigger. Matches Input component sizes.\n- `"xs"` \u2014 Extra small for compact UIs (h-5 / 20px)\n- `"sm"` \u2014 Small for secondary fields (h-6.5 / 26px)\n- `"base"` \u2014 Default size (h-9 / 36px)\n- `"lg"` \u2014 Large for prominent fields (h-10 / 40px)', values: ["xs", "sm", "base", "lg"], default: "base" }, inputSide: { type: "enum", optional: true, description: 'Position of the text input relative to chips in multi-select mode.\n- `"right"` \u2014 Input inline to the right of chips\n- `"top"` \u2014 Input above chips', values: ["right", "top"], descriptions: { right: "Input positioned inline to the right of chips", top: "Input positioned above chips" }, default: "right" }, items: { type: "T[]", required: true, description: "Array of items to display in the dropdown" }, value: { type: "T | T[]", optional: true, description: "Currently selected value(s)" }, children: { type: "ReactNode", optional: true, description: "Combobox content (trigger, content, items)" }, className: { type: "string", optional: true, description: "Additional CSS classes" }, label: { type: "ReactNode", optional: true, description: "Label content for the combobox (enables Field wrapper) - can be a string or any React node" }, required: { type: "boolean", optional: true, description: "Whether the combobox is required" }, labelTooltip: { type: "ReactNode", optional: true, description: "Tooltip content to display next to the label via an info icon" }, description: { type: "ReactNode", optional: true, description: "Helper text displayed below the combobox" }, error: { type: "string | object", optional: true, description: "Error message or validation error object" }, onValueChange: { type: "(value: T | T[]) => void", description: "Callback when selection changes" }, multiple: { type: "boolean", description: "Allow multiple selections" }, isItemEqualToValue: { type: "(item: T, value: T) => boolean", description: "Custom equality function for comparing items" } }, examples: ['<Combobox\n      value={value}\n      onValueChange={(v) => setValue(v as string | null)}\n      items={fruits}\n    >\n      <Combobox.TriggerInput placeholder="Please select" />\n      <Combobox.Content>\n        <Combobox.Empty />\n        <Combobox.List>\n          {(item: string) => (\n            <Combobox.Item key={item} value={item}>\n              {item}\n            </Combobox.Item>\n          )}\n        </Combobox.List>\n      </Combobox.Content>\n    </Combobox>', '<Combobox\n      value={value}\n      onValueChange={(nextValue) => setValue(nextValue as DatabaseItem | null)}\n      items={databaseItems}\n    >\n      <Combobox.TriggerValue\n        className="w-[240px]"\n        placeholder="Select a database"\n      />\n      <Combobox.Content>\n        <Combobox.Input placeholder="Search databases" />\n        <Combobox.Empty>No databases found.</Combobox.Empty>\n        <Combobox.List>\n          {(database: DatabaseItem) => (\n            <Combobox.Item key={database.value} value={database}>\n              {database.label}\n            </Combobox.Item>\n          )}\n        </Combobox.List>\n      </Combobox.Content>\n    </Combobox>', '<Combobox\n      value={value}\n      onValueChange={(v) => setValue(v as Language)}\n      items={languages}\n    >\n      <Combobox.TriggerValue className="w-[200px]" />\n      <Combobox.Content>\n        <Combobox.Input placeholder="Search languages" />\n        <Combobox.Empty />\n        <Combobox.List>\n          {(item: Language) => (\n            <Combobox.Item key={item.value} value={item}>\n              {item.emoji} {item.label}\n            </Combobox.Item>\n          )}\n        </Combobox.List>\n      </Combobox.Content>\n    </Combobox>', '<Combobox\n      value={value}\n      onValueChange={(v) => setValue(v as Language | null)}\n      items={languages}\n    >\n      <Combobox.TriggerValue\n        className="w-[200px]"\n        placeholder="Select a language"\n      />\n      <Combobox.Content>\n        <Combobox.Input placeholder="Search languages" />\n        <Combobox.Empty />\n        <Combobox.List>\n          {(item: Language) => (\n            <Combobox.Item key={item.value} value={item}>\n              {item.emoji} {item.label}\n            </Combobox.Item>\n          )}\n        </Combobox.List>\n      </Combobox.Content>\n    </Combobox>', '<Combobox\n      value={value}\n      onValueChange={(v) => setValue(v as ServerLocation | null)}\n      items={servers}\n    >\n      <Combobox.TriggerInput\n        className="w-[200px]"\n        placeholder="Select server"\n      />\n      <Combobox.Content>\n        <Combobox.Empty />\n        <Combobox.List>\n          {(group: ServerLocationGroup) => (\n            <Combobox.Group key={group.value} items={group.items}>\n              <Combobox.GroupLabel>{group.value}</Combobox.GroupLabel>\n              <Combobox.Collection>\n                {(item: ServerLocation) => (\n                  <Combobox.Item key={item.value} value={item}>\n                    {item.label}\n                  </Combobox.Item>\n                )}\n              </Combobox.Collection>\n            </Combobox.Group>\n          )}\n        </Combobox.List>\n      </Combobox.Content>\n    </Combobox>', '<div className="flex gap-2">\n      <Combobox\n        value={value}\n        onValueChange={setValue}\n        items={bots}\n        isItemEqualToValue={(bot: BotItem, selected: BotItem) =>\n          bot.value === selected.value\n        }\n        multiple\n      >\n        <Combobox.TriggerMultipleWithInput\n          className="w-[400px]"\n          placeholder="Select bots"\n          renderItem={(selected: BotItem) => (\n            <Combobox.Chip key={selected.value}>{selected.label}</Combobox.Chip>\n          )}\n          inputSide="right"\n        />\n        <Combobox.Content className="max-h-[200px] overflow-y-auto">\n          <Combobox.Empty />\n          <Combobox.List>\n            {(item: BotItem) => (\n              <Combobox.Item key={item.value} value={item}>\n                <div className="flex gap-2">\n                  <Text>{item.label}</Text>\n                  <Text variant="secondary">{item.author}</Text>\n                </div>\n              </Combobox.Item>\n            )}\n          </Combobox.List>\n        </Combobox.Content>\n      </Combobox>\n      <Button variant="primary">Submit</Button>\n    </div>', '<div className="w-80">\n      <Combobox\n        items={databases}\n        value={value}\n        onValueChange={setValue}\n        label="Database"\n        description="Select your preferred database"\n      >\n        <Combobox.TriggerInput placeholder="Select database" />\n        <Combobox.Content>\n          <Combobox.Empty />\n          <Combobox.List>\n            {(item: DatabaseItem) => (\n              <Combobox.Item key={item.value} value={item}>\n                {item.label}\n              </Combobox.Item>\n            )}\n          </Combobox.List>\n        </Combobox.Content>\n      </Combobox>\n    </div>', '<div className="flex flex-wrap items-start gap-4">\n      <Combobox value="Apple" items={fruits} disabled>\n        <Combobox.TriggerInput\n          className="w-[200px]"\n          placeholder="Select fruit"\n        />\n        <Combobox.Content>\n          <Combobox.Empty />\n          <Combobox.List>\n            {(item: string) => (\n              <Combobox.Item key={item} value={item}>\n                {item}\n              </Combobox.Item>\n            )}\n          </Combobox.List>\n        </Combobox.Content>\n      </Combobox>\n\n      <Combobox value={languages[0]} items={languages} disabled>\n        <Combobox.TriggerValue className="w-[200px]" />\n        <Combobox.Content>\n          <Combobox.Input placeholder="Search" />\n          <Combobox.Empty />\n          <Combobox.List>\n            {(item: Language) => (\n              <Combobox.Item key={item.value} value={item}>\n                {item.emoji} {item.label}\n              </Combobox.Item>\n            )}\n          </Combobox.List>\n        </Combobox.Content>\n      </Combobox>\n    </div>', '<div className="w-80">\n      <Combobox value={value} onValueChange={setValue} items={items}>\n        <Combobox.TriggerInput placeholder="Select database" />\n        <Combobox.Content>\n          <Combobox.Empty />\n          <Combobox.List>\n            {(item: DatabaseItemWithDisabled) => (\n              <Combobox.Item\n                key={item.value}\n                value={item}\n                disabled={item.disabled}\n              >\n                <span>\n                  {item.label}\n                  {item.reason && (\n                    <Text variant="secondary" size="xs" as="span">\n                      {" \u2014 "}\n                      {item.reason}\n                    </Text>\n                  )}\n                </span>\n              </Combobox.Item>\n            )}\n          </Combobox.List>\n        </Combobox.Content>\n      </Combobox>\n    </div>', '<div className="w-80">\n      <Combobox\n        items={databases}\n        value={value}\n        onValueChange={setValue}\n        label="Database"\n        error={{ message: "Please select a database", match: true }}\n      >\n        <Combobox.TriggerInput placeholder="Select database" />\n        <Combobox.Content>\n          <Combobox.Empty />\n          <Combobox.List>\n            {(item: DatabaseItem) => (\n              <Combobox.Item key={item.value} value={item}>\n                {item.label}\n              </Combobox.Item>\n            )}\n          </Combobox.List>\n        </Combobox.Content>\n      </Combobox>\n    </div>', '<div className="flex flex-wrap items-center gap-4">\n      <Combobox\n        size="sm"\n        value={smValue}\n        onValueChange={(v) => setSmValue(v as string | null)}\n        items={fruits.slice(0, 8)}\n      >\n        <Combobox.TriggerInput placeholder="Small (sm)" />\n        <Combobox.Content>\n          <Combobox.Empty />\n          <Combobox.List>\n            {(item: string) => (\n              <Combobox.Item key={item} value={item}>\n                {item}\n              </Combobox.Item>\n            )}\n          </Combobox.List>\n        </Combobox.Content>\n      </Combobox>\n      <Combobox\n        size="base"\n        value={baseValue}\n        onValueChange={(v) => setBaseValue(v as string | null)}\n        items={fruits.slice(0, 8)}\n      >\n        <Combobox.TriggerInput placeholder="Base (default)" />\n        <Combobox.Content>\n          <Combobox.Empty />\n          <Combobox.List>\n            {(item: string) => (\n              <Combobox.Item key={item} value={item}>\n                {item}\n              </Combobox.Item>\n            )}\n          </Combobox.List>\n        </Combobox.Content>\n      </Combobox>\n    </div>', '<div className="flex flex-wrap items-center gap-4">\n      <Combobox\n        size="sm"\n        value={smValue}\n        onValueChange={(v) => setSmValue(v as Language)}\n        items={languages}\n      >\n        <Combobox.TriggerValue className="w-[160px]" />\n        <Combobox.Content>\n          <Combobox.Input placeholder="Search" />\n          <Combobox.Empty />\n          <Combobox.List>\n            {(item: Language) => (\n              <Combobox.Item key={item.value} value={item}>\n                {item.emoji} {item.label}\n              </Combobox.Item>\n            )}\n          </Combobox.List>\n        </Combobox.Content>\n      </Combobox>\n      <Combobox\n        size="base"\n        value={baseValue}\n        onValueChange={(v) => setBaseValue(v as Language)}\n        items={languages}\n      >\n        <Combobox.TriggerValue className="w-[180px]" />\n        <Combobox.Content>\n          <Combobox.Input placeholder="Search" />\n          <Combobox.Empty />\n          <Combobox.List>\n            {(item: Language) => (\n              <Combobox.Item key={item.value} value={item}>\n                {item.emoji} {item.label}\n              </Combobox.Item>\n            )}\n          </Combobox.List>\n        </Combobox.Content>\n      </Combobox>\n    </div>', '<Combobox\n      value={value}\n      onValueChange={(v) => setValue(v as Language)}\n      items={languages}\n    >\n      <Combobox.Trigger render={<Button variant="ghost" size="sm" />}>\n        <Combobox.Value>\n          <span className="truncate">\n            {value.emoji} {value.label}\n          </span>\n        </Combobox.Value>\n        <CaretUpDownIcon size={14} className="shrink-0 text-kumo-subtle" />\n      </Combobox.Trigger>\n      <Combobox.Content>\n        <Combobox.Input placeholder="Search languages" />\n        <Combobox.Empty />\n        <Combobox.List>\n          {(item: Language) => (\n            <Combobox.Item key={item.value} value={item}>\n              {item.emoji} {item.label}\n            </Combobox.Item>\n          )}\n        </Combobox.List>\n      </Combobox.Content>\n    </Combobox>'], colors: ["bg-kumo-base", "bg-kumo-fill-hover", "bg-kumo-overlay", "bg-kumo-tint", "border-kumo-hairline", "ring-kumo-hairline", "ring-kumo-line", "text-kumo-default", "text-kumo-placeholder", "text-kumo-subtle"], subComponents: { Content: { name: "Content", description: "Content sub-component", props: { className: { type: "string", optional: true }, align: { type: 'ComboboxBase.Positioner.Props["align"]', optional: true }, alignOffset: { type: 'ComboboxBase.Positioner.Props["alignOffset"]', optional: true }, side: { type: 'ComboboxBase.Positioner.Props["side"]', optional: true }, sideOffset: { type: 'ComboboxBase.Positioner.Props["sideOffset"]', optional: true }, anchor: { type: 'ComboboxBase.Positioner.Props["anchor"]', optional: true }, positionMethod: { type: 'ComboboxBase.Positioner.Props["positionMethod"]', optional: true }, collisionAvoidance: { type: 'ComboboxBase.Positioner.Props["collisionAvoidance"]', optional: true }, collisionBoundary: { type: 'ComboboxBase.Positioner.Props["collisionBoundary"]', optional: true }, collisionPadding: { type: 'ComboboxBase.Positioner.Props["collisionPadding"]', optional: true }, sticky: { type: 'ComboboxBase.Positioner.Props["sticky"]', optional: true }, disableAnchorTracking: { type: 'ComboboxBase.Positioner.Props["disableAnchorTracking"]', optional: true }, initialFocus: { type: 'ComboboxBase.Popup.Props["initialFocus"]', optional: true }, finalFocus: { type: 'ComboboxBase.Popup.Props["finalFocus"]', optional: true }, container: { type: "PortalContainer", optional: true } } }, TriggerValue: { name: "TriggerValue", description: "TriggerValue sub-component", props: {} }, TriggerInput: { name: "TriggerInput", description: "TriggerInput sub-component", props: {} }, TriggerMultipleWithInput: { name: "TriggerMultipleWithInput", description: "TriggerMultipleWithInput sub-component", props: {} }, Chip: { name: "Chip", description: "Chip sub-component", props: {} }, Item: { name: "Item", description: "Item sub-component", props: {} }, Input: { name: "Input", description: "Input sub-component", props: {} }, Empty: { name: "Empty", description: "Empty sub-component", props: {} }, GroupLabel: { name: "GroupLabel", description: "GroupLabel sub-component", props: {} }, Group: { name: "Group", description: "Group sub-component", props: {} }, List: { name: "List", description: "List sub-component", props: {} }, Collection: { name: "Collection", description: "Renders filtered list items. Use when you need more control over item rendering.", props: { children: { type: "(item: T, index: number) => ReactNode", required: true, description: "Function that receives each filtered item and returns a node" } }, isPassThrough: true, baseComponent: "ComboboxBase.Collection", usageExamples: ["<Combobox.Collection>\n  {(item, index) => (\n    <Combobox.Item key={index} value={item}>\n      {item.label}\n    </Combobox.Item>\n  )}\n</Combobox.Collection>"] }, Trigger: { name: "Trigger", description: "Trigger sub-component (wraps ComboboxBase)", props: {}, isPassThrough: true, baseComponent: "ComboboxBase.Trigger" }, Value: { name: "Value", description: "Value sub-component (wraps ComboboxBase)", props: {}, isPassThrough: true, baseComponent: "ComboboxBase.Value" }, Icon: { name: "Icon", description: "Icon sub-component (wraps ComboboxBase)", props: {}, isPassThrough: true, baseComponent: "ComboboxBase.Icon" } } }, CommandPalette: { name: "CommandPalette", type: "component", description: "CommandPalette \u2014 accessible command palette / spotlight search overlay.", importPath: "@cloudflare/kumo", category: "Navigation", props: { open: { type: "boolean", required: true, description: "Whether the dialog is open" }, children: { type: "React.ReactNode", required: true, description: "Child content - typically one or more Panel components" }, container: { type: "PortalContainer", optional: true, description: "Container element for the portal. Use this to render the command palette inside a Shadow DOM or custom container. Overrides `KumoPortalProvider` context." }, finalFocus: { type: 'DialogBase.Popup.Props["finalFocus"]', optional: true, description: "Element to focus when the dialog closes. Defaults to the element that had focus before it opened." } }, examples: ['<div className="flex flex-col items-start gap-4">\n      <Button onClick={() => setOpen(true)}>Open Command Palette</Button>\n      {selectedItem && (\n        <p className="text-sm text-kumo-subtle">\n          Last selected:{" "}\n          <span className="text-kumo-default">{selectedItem}</span>\n        </p>\n      )}\n\n      <CommandPalette.Root\n        open={open}\n        onOpenChange={setOpen}\n        items={filteredGroups}\n        value={search}\n        onValueChange={setSearch}\n        itemToStringValue={(group) => group.label}\n        onSelect={(item, { newTab }) => {\n          console.log("Selected:", item.title, newTab ? "(new tab)" : "");\n          handleSelect(item);\n        }}\n        getSelectableItems={getSelectableItems}\n      >\n        <CommandPalette.Input placeholder="Type a command or search..." />\n        <CommandPalette.List>\n          <CommandPalette.Results>\n            {(group: CommandGroup) => (\n              <CommandPalette.Group key={group.id} items={group.items}>\n                <CommandPalette.GroupLabel>\n                  {group.label}\n                </CommandPalette.GroupLabel>\n                <CommandPalette.Items>\n                  {(item: CommandItem) => (\n                    <CommandPalette.Item\n                      key={item.id}\n                      value={item}\n                      onClick={() => handleSelect(item)}\n                    >\n                      <span className="flex items-center gap-3">\n                        {item.icon && (\n                          <span className="text-kumo-subtle">{item.icon}</span>\n                        )}\n                        <span>{item.title}</span>\n                      </span>\n                    </CommandPalette.Item>\n                  )}\n                </CommandPalette.Items>\n              </CommandPalette.Group>\n            )}\n          </CommandPalette.Results>\n          <CommandPalette.Empty>No commands found</CommandPalette.Empty>\n        </CommandPalette.List>\n        <CommandPalette.Footer>\n          <span className="flex items-center gap-2">\n            <kbd className="rounded border border-kumo-hairline bg-kumo-base px-1.5 py-0.5 text-[10px]">\n              \u2191\u2193\n            </kbd>\n            <span>Navigate</span>\n          </span>\n          <span className="flex items-center gap-2">\n            <kbd className="rounded border border-kumo-hairline bg-kumo-base px-1.5 py-0.5 text-[10px]">\n              \u21B5\n            </kbd>\n            <span>Select</span>\n          </span>\n        </CommandPalette.Footer>\n      </CommandPalette.Root>\n    </div>', '<div>\n      <Button onClick={() => setOpen(true)}>Open Simple Palette</Button>\n\n      <CommandPalette.Root\n        open={open}\n        onOpenChange={setOpen}\n        items={simpleItems}\n        value={search}\n        onValueChange={setSearch}\n        itemToStringValue={(item) => item.title}\n        onSelect={(item) => {\n          console.log("Selected:", item.title);\n          setOpen(false);\n        }}\n        getSelectableItems={(items) => items}\n      >\n        <CommandPalette.Input placeholder="Search actions..." />\n        <CommandPalette.List>\n          <CommandPalette.Results>\n            {(item: SimpleItem) => (\n              <CommandPalette.Item\n                key={item.id}\n                value={item}\n                onClick={() => {\n                  console.log("Clicked:", item.title);\n                  setOpen(false);\n                }}\n              >\n                {item.title}\n              </CommandPalette.Item>\n            )}\n          </CommandPalette.Results>\n          <CommandPalette.Empty>No actions found</CommandPalette.Empty>\n        </CommandPalette.List>\n      </CommandPalette.Root>\n    </div>', '<div>\n      <Button onClick={handleOpen}>Open with Loading</Button>\n\n      <CommandPalette.Root\n        open={open}\n        onOpenChange={setOpen}\n        items={loading ? [] : filteredGroups}\n        value={search}\n        onValueChange={setSearch}\n        itemToStringValue={(group) => group.label}\n        getSelectableItems={getSelectableItems}\n      >\n        <CommandPalette.Input placeholder="Search..." />\n        <CommandPalette.List>\n          {loading ? (\n            <CommandPalette.Loading />\n          ) : (\n            <>\n              <CommandPalette.Results>\n                {(group: CommandGroup) => (\n                  <CommandPalette.Group key={group.id} items={group.items}>\n                    <CommandPalette.GroupLabel>\n                      {group.label}\n                    </CommandPalette.GroupLabel>\n                    <CommandPalette.Items>\n                      {(item: CommandItem) => (\n                        <CommandPalette.Item\n                          key={item.id}\n                          value={item}\n                          onClick={() => setOpen(false)}\n                        >\n                          <span className="flex items-center gap-3">\n                            {item.icon && (\n                              <span className="text-kumo-subtle">\n                                {item.icon}\n                              </span>\n                            )}\n                            <span>{item.title}</span>\n                          </span>\n                        </CommandPalette.Item>\n                      )}\n                    </CommandPalette.Items>\n                  </CommandPalette.Group>\n                )}\n              </CommandPalette.Results>\n              <CommandPalette.Empty>No results found</CommandPalette.Empty>\n            </>\n          )}\n        </CommandPalette.List>\n      </CommandPalette.Root>\n    </div>', '<div className="flex flex-col items-start gap-4">\n      <Button onClick={() => setOpen(true)}>\n        Open Palette (No Autocomplete)\n      </Button>\n\n      <CommandPalette.Root\n        open={open}\n        onOpenChange={setOpen}\n        items={filteredGroups}\n        value={search}\n        onValueChange={setSearch}\n        itemToStringValue={(group) => group.label}\n        onSelect={(item) => {\n          console.log("Selected:", item.title);\n          setOpen(false);\n          setSearch("");\n        }}\n        getSelectableItems={getSelectableItems}\n      >\n        <CommandPalette.Input\n          placeholder="Search commands..."\n          autoComplete="off"\n          autoCorrect="off"\n          autoCapitalize="none"\n          spellCheck={false}\n          data-1p-ignore="true"\n          data-lpignore="true"\n        />\n        <CommandPalette.List>\n          <CommandPalette.Results>\n            {(group: CommandGroup) => (\n              <CommandPalette.Group key={group.id} items={group.items}>\n                <CommandPalette.GroupLabel>\n                  {group.label}\n                </CommandPalette.GroupLabel>\n                <CommandPalette.Items>\n                  {(item: CommandItem) => (\n                    <CommandPalette.Item\n                      key={item.id}\n                      value={item}\n                      onClick={() => {\n                        setOpen(false);\n                        setSearch("");\n                      }}\n                    >\n                      <span className="flex items-center gap-3">\n                        {item.icon && (\n                          <span className="text-kumo-subtle">{item.icon}</span>\n                        )}\n                        <span>{item.title}</span>\n                      </span>\n                    </CommandPalette.Item>\n                  )}\n                </CommandPalette.Items>\n              </CommandPalette.Group>\n            )}\n          </CommandPalette.Results>\n          <CommandPalette.Empty>No commands found</CommandPalette.Empty>\n        </CommandPalette.List>\n      </CommandPalette.Root>\n    </div>', '<div>\n      <Button onClick={() => setOpen(true)}>Open with ResultItem</Button>\n\n      <CommandPalette.Root\n        open={open}\n        onOpenChange={setOpen}\n        items={searchResults}\n        value={search}\n        onValueChange={setSearch}\n        itemToStringValue={(item) => item.title}\n        getSelectableItems={(items) => items}\n      >\n        <CommandPalette.Input placeholder="Search documentation..." />\n        <CommandPalette.List>\n          <CommandPalette.Results>\n            {(item: SearchResult) => (\n              <CommandPalette.ResultItem\n                key={item.id}\n                value={item}\n                title={item.title}\n                breadcrumbs={item.breadcrumbs}\n                icon={item.icon}\n                onClick={() => {\n                  console.log("Navigate to:", item.title);\n                  setOpen(false);\n                }}\n              />\n            )}\n          </CommandPalette.Results>\n          <CommandPalette.Empty>No pages found</CommandPalette.Empty>\n        </CommandPalette.List>\n        <CommandPalette.Footer>\n          <span className="flex items-center gap-2">\n            <kbd className="rounded border border-kumo-hairline bg-kumo-base px-1.5 py-0.5 text-[10px]">\n              \u2191\u2193\n            </kbd>\n            <span>Navigate</span>\n          </span>\n          <span className="flex items-center gap-2">\n            <kbd className="rounded border border-kumo-hairline bg-kumo-base px-1.5 py-0.5 text-[10px]">\n              \u2318\u21B5\n            </kbd>\n            <span>Open in new tab</span>\n          </span>\n        </CommandPalette.Footer>\n      </CommandPalette.Root>\n    </div>'], colors: ["bg-kumo-base", "bg-kumo-elevated", "bg-kumo-fill", "bg-kumo-overlay", "bg-kumo-warning", "ring-kumo-brand", "ring-kumo-hairline", "text-kumo-default", "text-kumo-subtle"] }, DatePicker: { name: "DatePicker", type: "component", description: "DatePicker \u2014 a date selection calendar.", importPath: "@cloudflare/kumo", category: "Input", props: { className: { type: "string", description: "Additional CSS classes" }, children: { type: "ReactNode", description: "Child elements" } }, examples: ['<div className="flex flex-col gap-4">\n      <DatePicker\n        className="p-3"\n        mode="single"\n        selected={date}\n        onChange={(d) => {\n          if (d) {\n            setDate(d);\n          }\n        }}\n      />\n      <p className="text-sm text-kumo-subtle">\n        Selected: {date ? date.toLocaleDateString() : "None"}\n      </p>\n    </div>', '<div className="flex flex-col gap-4">\n      <DatePicker\n        className="p-3"\n        mode="multiple"\n        selected={dates}\n        onChange={setDates}\n        max={5}\n      />\n      <p className="text-sm text-kumo-subtle">\n        Selected: {dates?.length ?? 0} date(s)\n      </p>\n    </div>', '<div className="flex flex-col gap-4">\n      <DatePicker\n        className="p-3"\n        mode="range"\n        selected={range}\n        onChange={setRange}\n        numberOfMonths={2}\n      />\n      <p className="text-sm text-kumo-subtle">\n        Range:{" "}\n        {range?.from\n          ? `${range.from.toLocaleDateString()} - ${range.to?.toLocaleDateString() ?? "..."}`\n          : "None"}\n      </p>\n    </div>', '<div className="flex flex-col gap-4">\n      <DatePicker\n        className="p-3"\n        mode="range"\n        selected={range}\n        onChange={setRange}\n        min={3}\n        max={7}\n        footer={\n          <span className="text-xs text-kumo-subtle">Select 3-7 nights</span>\n        }\n      />\n    </div>', '<DatePicker\n      className="p-3"\n      mode="single"\n      selected={date}\n      onChange={setDate}\n      captionLayout="dropdown"\n      startMonth={new Date(2020, 0)}\n      endMonth={new Date(2030, 11)}\n    />', '<Popover>\n      <Popover.Trigger\n        render={<Button variant="outline" icon={CalendarDotsIcon} />}\n      >\n        {date ? date.toLocaleDateString() : "Pick a date"}\n      </Popover.Trigger>\n      <Popover.Content className="p-3">\n        <DatePicker mode="single" selected={date} onChange={setDate} />\n      </Popover.Content>\n    </Popover>', '<Popover>\n      <Popover.Trigger\n        render={<Button variant="outline" icon={CalendarDotsIcon} />}\n      >\n        {formatRange()}\n      </Popover.Trigger>\n      <Popover.Content className="p-3">\n        <DatePicker\n          mode="range"\n          selected={range}\n          onChange={setRange}\n          numberOfMonths={2}\n        />\n      </Popover.Content>\n    </Popover>', '<Popover>\n      <Popover.Trigger\n        render={<Button variant="outline" icon={CalendarDotsIcon} />}\n      >\n        {formatRange()}\n      </Popover.Trigger>\n      <Popover.Content className="p-0">\n        <div className="flex">\n          <div className="flex flex-col gap-1 border-r border-kumo-hairline p-2 text-sm">\n            {presets.map((preset) => {\n              const isActive = isPresetActive(preset);\n              return (\n                <button\n                  key={preset.label}\n                  type="button"\n                  onClick={() => handlePresetClick(preset)}\n                  className={`rounded-md px-3 py-1.5 text-left whitespace-nowrap ${\n                    isActive\n                      ? "bg-kumo-contrast text-kumo-inverse"\n                      : "text-kumo-subtle hover:bg-kumo-control"\n                  }`}\n                >\n                  {preset.label}\n                </button>\n              );\n            })}\n          </div>\n          <div className="p-3">\n            <DatePicker\n              mode="range"\n              selected={range}\n              onChange={setRange}\n              month={month}\n              onMonthChange={setMonth}\n              numberOfMonths={2}\n            />\n          </div>\n        </div>\n      </Popover.Content>\n    </Popover>', '<DatePicker\n      className="p-3"\n      mode="multiple"\n      selected={dates}\n      onChange={setDates}\n      max={maxDays}\n      disabled={unavailableDates}\n      fixedWeeks\n      footer={\n        <p className="w-full pt-2 text-xs text-kumo-subtle">\n          {selectedCount}/{maxDays} days selected. Grayed dates are unavailable.\n        </p>\n      }\n    />'], colors: ["bg-kumo-base", "bg-kumo-contrast", "bg-kumo-fill", "bg-kumo-interact", "bg-kumo-tint", "ring-kumo-brand", "ring-kumo-line", "text-kumo-default", "text-kumo-inactive", "text-kumo-inverse", "text-kumo-link", "text-kumo-subtle"] }, DateRangePicker: { name: "DateRangePicker", type: "component", description: "DateRangePicker \u2014 dual-calendar date range selector.", importPath: "@cloudflare/kumo", category: "Input", props: { size: { type: "enum", optional: true, description: 'Calendar size.\n- `"sm"` \u2014 Compact calendar for tight spaces\n- `"base"` \u2014 Default calendar size\n- `"lg"` \u2014 Large calendar for prominent date selection', values: ["sm", "base", "lg"], descriptions: { sm: "Compact calendar for tight spaces", base: "Default calendar size", lg: "Large calendar for prominent date selection" }, classes: { sm: "p-3 gap-2", base: "p-4 gap-2.5", lg: "p-5 gap-3" }, default: "base" }, variant: { type: "enum", optional: true, description: 'Visual variant.\n- `"default"` \u2014 Standard appearance with overlay background\n- `"subtle"` \u2014 Minimal background', values: ["default", "subtle"], descriptions: { default: "Default calendar appearance", subtle: "Subtle calendar with minimal background" }, classes: { default: "bg-kumo-overlay", subtle: "bg-kumo-base" }, default: "default" }, timezone: { type: "string", optional: true, description: "Display timezone string shown in the footer." }, className: { type: "string", optional: true, description: "Additional CSS classes merged via `cn()`." }, onStartDateChange: { type: "(date: Date | null) => void", description: "Callback when start date changes" }, onEndDateChange: { type: "(date: Date | null) => void", description: "Callback when end date changes" } }, examples: [], colors: ["bg-kumo-base", "bg-kumo-contrast", "bg-kumo-fill", "bg-kumo-interact", "bg-kumo-overlay", "ring-kumo-focus", "text-kumo-default", "text-kumo-inverse", "text-kumo-subtle"], styling: { sizeVariants: { sm: { height: 0, classes: "p-3 gap-2", dimensions: { calendarWidth: 168, cellHeight: 22, cellWidth: 24, textSize: 12, iconSize: 14, padding: 12, gap: 8 } }, base: { height: 0, classes: "p-4 gap-2.5", dimensions: { calendarWidth: 196, cellHeight: 26, cellWidth: 28, textSize: 14, iconSize: 16, padding: 16, gap: 10 } }, lg: { height: 0, classes: "p-5 gap-3", dimensions: { calendarWidth: 252, cellHeight: 32, cellWidth: 36, textSize: 16, iconSize: 18, padding: 20, gap: 12 } } } } }, Dialog: { name: "Dialog", type: "component", description: "Dialog component", importPath: "@cloudflare/kumo", category: "Overlay", props: { size: { type: "enum", values: ["base", "sm", "lg", "xl"], default: "base", descriptions: { base: "Default dialog width (384px)", sm: "Small dialog for simple confirmations (288px)", lg: "Large dialog for complex content (512px)", xl: "Extra large dialog for detailed views (768px)" }, classes: { base: "sm:w-96", sm: "sm:w-72", lg: "sm:w-[32rem]", xl: "sm:w-[48rem]" } }, role: { type: "enum", values: ["dialog", "alertdialog"], default: "dialog", descriptions: { dialog: "Standard dialog for general-purpose modals", alertdialog: "Alert dialog for confirmation flows requiring explicit user acknowledgment" } }, className: { type: "string", description: "Additional CSS classes" }, children: { type: "ReactNode", description: "Child elements" } }, examples: ['<Dialog.Root>\n      <Dialog.Trigger render={(p) => <Button {...p}>Click me</Button>} />\n      <Dialog className="p-8">\n        <div className="mb-4 flex items-start justify-between gap-4">\n          <Dialog.Title className="text-2xl font-semibold">\n            Modal Title\n          </Dialog.Title>\n          <Dialog.Close\n            aria-label="Close"\n            render={(props) => (\n              <Button\n                {...props}\n                variant="ghost"\n                shape="square"\n                icon={<X />}\n                aria-label="Close"\n              />\n            )}\n          />\n        </div>\n        <Dialog.Description className="text-kumo-subtle">\n          Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do\n          eiusmod tempor incididunt ut labore et dolore magna aliqua.\n        </Dialog.Description>\n      </Dialog>\n    </Dialog.Root>', '<Dialog.Root>\n      <Dialog.Trigger render={(p) => <Button {...p}>Save changes</Button>} />\n      <Dialog className="p-8">\n        <div className="mb-4 flex items-start justify-between gap-4">\n          <Dialog.Title className="text-2xl font-semibold">\n            Save changes\n          </Dialog.Title>\n          <Dialog.Close\n            aria-label="Close"\n            render={(props) => (\n              <Button\n                {...props}\n                variant="ghost"\n                shape="square"\n                icon={<X />}\n                aria-label="Close"\n              />\n            )}\n          />\n        </div>\n        <Dialog.Description className="text-kumo-subtle">\n          Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do\n          eiusmod tempor incididunt ut labore et dolore magna aliqua.\n        </Dialog.Description>\n        <div className="mt-8 flex justify-end gap-2">\n          <Dialog.Close\n            render={(props) => (\n              <Button variant="secondary" {...props}>\n                Cancel\n              </Button>\n            )}\n          />\n          <Dialog.Close\n            render={(props) => (\n              <Button variant="primary" {...props}>\n                Save\n              </Button>\n            )}\n          />\n        </div>\n      </Dialog>\n    </Dialog.Root>', '<Dialog.Root>\n      <Dialog.Trigger\n        render={(p) => <Button {...p}>Open capped dialog</Button>}\n      />\n      <Dialog className="max-w-lg p-8">\n        <div className="mb-4 flex items-start justify-between gap-4">\n          <Dialog.Title className="text-2xl font-semibold">\n            Max width override\n          </Dialog.Title>\n          <Dialog.Close\n            aria-label="Close"\n            render={(props) => (\n              <Button\n                {...props}\n                variant="ghost"\n                shape="square"\n                icon={<X />}\n                aria-label="Close"\n              />\n            )}\n          />\n        </div>\n        <Dialog.Description className="text-kumo-subtle">\n          This dialog uses <code>className="max-w-lg"</code> and should stay\n          capped around 512px on desktop.\n        </Dialog.Description>\n        <div className="mt-4 truncate rounded-md border border-kumo-line bg-kumo-recessed p-3 font-mono text-sm">\n          abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789\n        </div>\n      </Dialog>\n    </Dialog.Root>', '<Dialog.Root role="alertdialog">\n      <Dialog.Trigger\n        render={(p) => (\n          <Button {...p} variant="destructive">\n            Delete Project\n          </Button>\n        )}\n      />\n      <Dialog className="p-8">\n        <div className="mb-4 flex items-center gap-3">\n          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-kumo-danger/20">\n            <Warning size={20} className="text-kumo-danger" />\n          </div>\n          <Dialog.Title className="text-xl font-semibold">\n            Delete Project?\n          </Dialog.Title>\n        </div>\n        <Dialog.Description className="text-kumo-subtle">\n          This action cannot be undone. This will permanently delete the project\n          and all associated data.\n        </Dialog.Description>\n        <div className="mt-8 flex justify-end gap-2">\n          <Dialog.Close\n            render={(props) => (\n              <Button variant="secondary" {...props}>\n                Cancel\n              </Button>\n            )}\n          />\n          <Dialog.Close\n            render={(props) => (\n              <Button variant="destructive" {...props}>\n                Delete\n              </Button>\n            )}\n          />\n        </div>\n      </Dialog>\n    </Dialog.Root>', '<Dialog.Root role="alertdialog">\n      <Dialog.Trigger\n        render={(p) => (\n          <Button {...p} variant="destructive">\n            Delete Account\n          </Button>\n        )}\n      />\n      <Dialog className="p-8">\n        <div className="mb-4 flex items-center gap-3">\n          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-kumo-danger/20">\n            <Warning size={20} className="text-kumo-danger" weight="fill" />\n          </div>\n          <Dialog.Title className="text-xl font-semibold">\n            Delete Account?\n          </Dialog.Title>\n        </div>\n        <Dialog.Description className="text-kumo-subtle">\n          This action cannot be undone. All your data will be permanently\n          removed from our servers. Are you sure you want to proceed?\n        </Dialog.Description>\n        <div className="mt-8 flex justify-end gap-2">\n          <Dialog.Close\n            render={(props) => (\n              <Button variant="secondary" {...props}>\n                Cancel\n              </Button>\n            )}\n          />\n          <Dialog.Close\n            render={(props) => (\n              <Button variant="destructive" {...props}>\n                Delete Account\n              </Button>\n            )}\n          />\n        </div>\n      </Dialog>\n    </Dialog.Root>', '<Dialog.Root>\n      <Dialog.Trigger render={(p) => <Button {...p}>Open Form</Button>} />\n      <Dialog className="p-8">\n        <div className="mb-4 flex items-start justify-between gap-4">\n          <Dialog.Title className="text-2xl font-semibold">\n            Create Resource\n          </Dialog.Title>\n          <Dialog.Close\n            aria-label="Close"\n            render={(props) => (\n              <Button\n                {...props}\n                variant="ghost"\n                shape="square"\n                icon={<X />}\n                aria-label="Close"\n              />\n            )}\n          />\n        </div>\n        <Dialog.Description className="mb-4 text-kumo-subtle">\n          Select a region for your new resource.\n        </Dialog.Description>\n        <Select\n          className="w-full"\n          placeholder="Select region..."\n          renderValue={(v) => regions.find((r) => r.value === v)?.label}\n        >\n          {regions.map((region) => (\n            <Select.Option key={region.value} value={region.value}>\n              {region.label}\n            </Select.Option>\n          ))}\n        </Select>\n        <div className="mt-8 flex justify-end gap-2">\n          <Dialog.Close\n            render={(props) => (\n              <Button variant="secondary" {...props}>\n                Cancel\n              </Button>\n            )}\n          />\n          <Dialog.Close\n            render={(props) => (\n              <Button variant="primary" {...props}>\n                Create\n              </Button>\n            )}\n          />\n        </div>\n      </Dialog>\n    </Dialog.Root>', '<Dialog.Root>\n      <Dialog.Trigger render={(p) => <Button {...p}>Open Form</Button>} />\n      <Dialog className="p-8">\n        <div className="mb-4 flex items-start justify-between gap-4">\n          <Dialog.Title className="text-2xl font-semibold">\n            Create Resource\n          </Dialog.Title>\n          <Dialog.Close\n            aria-label="Close"\n            render={(props) => (\n              <Button\n                {...props}\n                variant="ghost"\n                shape="square"\n                icon={<X />}\n                aria-label="Close"\n              />\n            )}\n          />\n        </div>\n        <Dialog.Description className="mb-4 text-kumo-subtle">\n          Search and select a region for your new resource.\n        </Dialog.Description>\n        <Combobox value={value} onValueChange={setValue} items={regions}>\n          <Combobox.TriggerInput\n            className="w-full"\n            placeholder="Search regions..."\n          />\n          <Combobox.Content>\n            <Combobox.Empty>No regions found</Combobox.Empty>\n            <Combobox.List>\n              {(item: { value: string; label: string }) => (\n                <Combobox.Item key={item.value} value={item}>\n                  {item.label}\n                </Combobox.Item>\n              )}\n            </Combobox.List>\n          </Combobox.Content>\n        </Combobox>\n        <div className="mt-8 flex justify-end gap-2">\n          <Dialog.Close\n            render={(props) => (\n              <Button variant="secondary" {...props}>\n                Cancel\n              </Button>\n            )}\n          />\n          <Dialog.Close\n            render={(props) => (\n              <Button variant="primary" {...props}>\n                Create\n              </Button>\n            )}\n          />\n        </div>\n      </Dialog>\n    </Dialog.Root>', '<Dialog.Root>\n      <Dialog.Trigger render={(p) => <Button {...p}>Open Form</Button>} />\n      <Dialog className="p-8">\n        <div className="mb-4 flex items-start justify-between gap-4">\n          <Dialog.Title className="text-2xl font-semibold">\n            Resource Actions\n          </Dialog.Title>\n          <Dialog.Close\n            aria-label="Close"\n            render={(props) => (\n              <Button\n                {...props}\n                variant="ghost"\n                shape="square"\n                icon={<X />}\n                aria-label="Close"\n              />\n            )}\n          />\n        </div>\n        <Dialog.Description className="mb-4 text-kumo-subtle">\n          Choose an action for the selected resource.\n        </Dialog.Description>\n        <DropdownMenu>\n          <DropdownMenu.Trigger render={<Button>Actions</Button>} />\n          <DropdownMenu.Content>\n            <DropdownMenu.Item>Edit</DropdownMenu.Item>\n            <DropdownMenu.Item>Duplicate</DropdownMenu.Item>\n            <DropdownMenu.Separator />\n            <DropdownMenu.Item variant="danger">Delete</DropdownMenu.Item>\n          </DropdownMenu.Content>\n        </DropdownMenu>\n        <div className="mt-8 flex justify-end">\n          <Dialog.Close\n            render={(props) => (\n              <Button variant="secondary" {...props}>\n                Close\n              </Button>\n            )}\n          />\n        </div>\n      </Dialog>\n    </Dialog.Root>', '<div className="flex flex-wrap gap-2">\n      {sizes.map(({ size, label, width }) => (\n        <Dialog.Root key={size}>\n          <Dialog.Trigger\n            render={(p) => (\n              <Button variant="secondary" {...p}>\n                {label} ({width})\n              </Button>\n            )}\n          />\n          <Dialog size={size} className="p-8">\n            <div className="mb-4 flex items-start justify-between gap-4">\n              <Dialog.Title className="text-2xl font-semibold">\n                {label} Dialog\n              </Dialog.Title>\n              <Dialog.Close\n                aria-label="Close"\n                render={(props) => (\n                  <Button\n                    {...props}\n                    variant="ghost"\n                    shape="square"\n                    icon={<X />}\n                    aria-label="Close"\n                  />\n                )}\n              />\n            </div>\n            <Dialog.Description className="text-kumo-subtle">\n              This <code>size="{size}"</code> dialog should stay at {width} wide\n              regardless of the content below.\n            </Dialog.Description>\n            <div className="mt-4 overflow-auto rounded-md border border-kumo-line">\n              <table className="w-max text-sm">\n                <thead className="bg-kumo-elevated text-left">\n                  <tr>\n                    <th className="px-3 py-2">Resource</th>\n                    <th className="px-3 py-2">Region</th>\n                    <th className="px-3 py-2">Status</th>\n                    <th className="px-3 py-2">Latency</th>\n                    <th className="px-3 py-2">Requests</th>\n                    <th className="px-3 py-2">Last Deployed</th>\n                  </tr>\n                </thead>\n                <tbody className="divide-y divide-kumo-hairline">\n                  <tr>\n                    <td className="px-3 py-2">api-gateway-prod</td>\n                    <td className="px-3 py-2">us-east-1</td>\n                    <td className="px-3 py-2 text-kumo-success">Healthy</td>\n                    <td className="px-3 py-2">12ms</td>\n                    <td className="px-3 py-2">1,234,567</td>\n                    <td className="px-3 py-2">2026-06-23</td>\n                  </tr>\n                  <tr>\n                    <td className="px-3 py-2">worker-analytics</td>\n                    <td className="px-3 py-2">eu-west-1</td>\n                    <td className="px-3 py-2 text-kumo-warning">Degraded</td>\n                    <td className="px-3 py-2">89ms</td>\n                    <td className="px-3 py-2">456,789</td>\n                    <td className="px-3 py-2">2026-06-22</td>\n                  </tr>\n                </tbody>\n              </table>\n            </div>\n            <div className="mt-6 flex justify-end gap-2">\n              <Dialog.Close\n                render={(props) => (\n                  <Button variant="secondary" {...props}>\n                    Close\n                  </Button>\n                )}\n              />\n            </div>\n          </Dialog>\n        </Dialog.Root>\n      ))}\n    </div>'], colors: ["bg-kumo-base", "bg-kumo-recessed", "ring-kumo-line", "text-kumo-default"], subComponents: { Root: { name: "Root", description: "Root sub-component", props: {} }, Trigger: { name: "Trigger", description: "Trigger sub-component", props: {} }, Title: { name: "Title", description: "Title sub-component", props: {} }, Description: { name: "Description", description: "Description sub-component", props: {} }, Close: { name: "Close", description: "Close sub-component", props: {} } }, styling: { dimensions: { sm: { width: 350, titleSize: 20, descSize: 16, padding: 16, gap: 8, buttonSize: "sm" }, base: { width: 384, titleSize: 20, descSize: 16, padding: 24, gap: 16, buttonSize: "base" }, lg: { width: 512, titleSize: 20, descSize: 16, padding: 24, gap: 16, buttonSize: "base" }, xl: { width: 768, titleSize: 20, descSize: 16, padding: 24, gap: 16, buttonSize: "base" } }, baseTokens: { background: "color-surface", text: "text-color-surface", borderRadius: 12, shadow: "shadow-m" }, backdrop: { background: "color-surface-secondary", opacity: 0.8 }, header: { title: { fontWeight: 600, color: "text-color-surface" }, closeIcon: { name: "ph-x", size: 20, color: "text-color-muted" } }, description: { fontWeight: 400, color: "text-color-muted" }, buttons: { primary: { background: "color-primary", text: "white" }, secondary: { ring: "color-border", text: "text-color-surface" } } } }, DropdownMenu: { name: "DropdownMenu", type: "component", description: "DropdownMenu \u2014 accessible dropdown menu anchored to a trigger.", importPath: "@cloudflare/kumo", category: "Overlay", props: { variant: { type: "enum", optional: true, description: 'Visual style of the dropdown item.\n- `"default"` \u2014 Standard item appearance\n- `"danger"` \u2014 Destructive action with red text', values: ["default", "danger"], descriptions: { default: "Default dropdown item appearance", danger: "Destructive action item" }, classes: { danger: "text-kumo-danger data-highlighted:bg-kumo-danger/5 data-highlighted:text-kumo-danger" }, default: "default" } }, examples: ["<DropdownMenu>\n      <DropdownMenu.Trigger render={<Button icon={PlusIcon}>Add</Button>} />\n      <DropdownMenu.Content>\n        <DropdownMenu.Item>Worker</DropdownMenu.Item>\n        <DropdownMenu.Item>Pages</DropdownMenu.Item>\n        <DropdownMenu.Item>KV Namespace</DropdownMenu.Item>\n      </DropdownMenu.Content>\n    </DropdownMenu>", "<DropdownMenu>\n      <DropdownMenu.Trigger render={<Button>View Options</Button>} />\n      <DropdownMenu.Content>\n        <DropdownMenu.Group>\n          <DropdownMenu.Label>Display</DropdownMenu.Label>\n          <DropdownMenu.CheckboxItem\n            checked={showSidebar}\n            onCheckedChange={setShowSidebar}\n          >\n            Show sidebar\n          </DropdownMenu.CheckboxItem>\n          <DropdownMenu.CheckboxItem\n            checked={showLineNumbers}\n            onCheckedChange={setShowLineNumbers}\n          >\n            Show line numbers\n          </DropdownMenu.CheckboxItem>\n          <DropdownMenu.CheckboxItem\n            checked={wordWrap}\n            onCheckedChange={setWordWrap}\n          >\n            Word wrap\n          </DropdownMenu.CheckboxItem>\n        </DropdownMenu.Group>\n      </DropdownMenu.Content>\n    </DropdownMenu>", '<DropdownMenu>\n      <DropdownMenu.Trigger render={<Button icon={UserIcon}>Account</Button>} />\n      <DropdownMenu.Content>\n        <DropdownMenu.Item icon={UserIcon}>Profile</DropdownMenu.Item>\n        <DropdownMenu.Item icon={CreditCardIcon}>Billing</DropdownMenu.Item>\n        <DropdownMenu.Item icon={MoonIcon}>Dark mode</DropdownMenu.Item>\n\n        {/* Language submenu with RadioGroup */}\n        <DropdownMenu.Sub>\n          <DropdownMenu.SubTrigger icon={GlobeIcon}>\n            Language\n          </DropdownMenu.SubTrigger>\n          <DropdownMenu.SubContent>\n            <DropdownMenu.Group>\n              <DropdownMenu.RadioGroup\n                value={language}\n                onValueChange={setLanguage}\n              >\n                {languages.map((lang) => (\n                  <DropdownMenu.RadioItem key={lang.code} value={lang.code}>\n                    {lang.label}\n                    <DropdownMenu.RadioItemIndicator />\n                  </DropdownMenu.RadioItem>\n                ))}\n              </DropdownMenu.RadioGroup>\n            </DropdownMenu.Group>\n          </DropdownMenu.SubContent>\n        </DropdownMenu.Sub>\n\n        {/* Timezone submenu with RadioGroup */}\n        <DropdownMenu.Sub>\n          <DropdownMenu.SubTrigger icon={<ClockIcon weight="duotone" />}>\n            Set Timezone\n          </DropdownMenu.SubTrigger>\n          <DropdownMenu.SubContent>\n            <DropdownMenu.Group>\n              <DropdownMenu.RadioGroup\n                value={timezone}\n                onValueChange={setTimezone}\n              >\n                {timezones.map((tz) => (\n                  <DropdownMenu.RadioItem key={tz.value} value={tz.value}>\n                    {tz.label}\n                    <DropdownMenu.RadioItemIndicator />\n                  </DropdownMenu.RadioItem>\n                ))}\n              </DropdownMenu.RadioGroup>\n            </DropdownMenu.Group>\n          </DropdownMenu.SubContent>\n        </DropdownMenu.Sub>\n\n        <DropdownMenu.Separator />\n        <DropdownMenu.Item icon={SignOutIcon} variant="danger">\n          Log out\n        </DropdownMenu.Item>\n      </DropdownMenu.Content>\n    </DropdownMenu>', '<DropdownMenu>\n      <DropdownMenu.Trigger render={<Button>Edit</Button>} />\n      <DropdownMenu.Content>\n        <DropdownMenu.Item icon={PencilSimpleIcon}>Rename</DropdownMenu.Item>\n        <DropdownMenu.Item icon={CopyIcon}>Duplicate</DropdownMenu.Item>\n        <DropdownMenu.Separator />\n        <DropdownMenu.Item>Move to folder</DropdownMenu.Item>\n        <DropdownMenu.Item>Add to favorites</DropdownMenu.Item>\n        <DropdownMenu.Separator />\n        <DropdownMenu.Item icon={TrashIcon} variant="danger">\n          Delete\n        </DropdownMenu.Item>\n      </DropdownMenu.Content>\n    </DropdownMenu>', '<div className="flex flex-col items-start gap-2">\n      <DropdownMenu>\n        <DropdownMenu.Trigger render={<Button>Actions</Button>} />\n        <DropdownMenu.Content>\n          <DropdownMenu.Item\n            icon={CopyIcon}\n            onClick={() => setLastAction("Duplicated")}\n          >\n            Duplicate\n          </DropdownMenu.Item>\n          <DropdownMenu.Item\n            icon={PencilSimpleIcon}\n            onClick={() => setLastAction("Renamed")}\n          >\n            Rename\n          </DropdownMenu.Item>\n          <DropdownMenu.Item\n            icon={<ArrowsClockwiseIcon className="animate-spin" />}\n            onClick={() => setLastAction("Refreshed")}\n          >\n            Refresh\n          </DropdownMenu.Item>\n          <DropdownMenu.Separator />\n          <DropdownMenu.Item\n            icon={TrashIcon}\n            variant="danger"\n            onClick={() => setLastAction("Deleted")}\n          >\n            Delete\n          </DropdownMenu.Item>\n        </DropdownMenu.Content>\n      </DropdownMenu>\n      {lastAction && (\n        <p className="text-sm text-kumo-subtle">\n          Last action: <span className="text-kumo-default">{lastAction}</span>\n        </p>\n      )}\n    </div>', '<DropdownMenu>\n      <DropdownMenu.Trigger\n        render={<button type="button" className="rounded-full" />}\n      >\n        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-kumo-brand text-sm font-medium text-white">\n          MR\n        </span>\n      </DropdownMenu.Trigger>\n      <DropdownMenu.Content>\n        <DropdownMenu.Item icon={UserIcon}>Profile</DropdownMenu.Item>\n        <DropdownMenu.Item icon={GearIcon}>Settings</DropdownMenu.Item>\n        <DropdownMenu.Separator />\n        <DropdownMenu.Item icon={SignOutIcon} variant="danger">\n          Log out\n        </DropdownMenu.Item>\n      </DropdownMenu.Content>\n    </DropdownMenu>', "<DropdownMenu>\n      <DropdownMenu.Trigger render={<Button>Open long list</Button>} />\n      <DropdownMenu.Content>\n        {items.map((item) => (\n          <DropdownMenu.Item key={item}>{item}</DropdownMenu.Item>\n        ))}\n      </DropdownMenu.Content>\n    </DropdownMenu>", '<DropdownMenu>\n      <DropdownMenu.Trigger render={<Button>Resources</Button>} />\n      <DropdownMenu.Content>\n        <DropdownMenu.LinkItem href="/settings" icon={GearIcon}>\n          Settings\n        </DropdownMenu.LinkItem>\n        <DropdownMenu.LinkItem href="/docs" icon={BookOpenIcon}>\n          Documentation\n        </DropdownMenu.LinkItem>\n        <DropdownMenu.Separator />\n        <DropdownMenu.LinkItem\n          href="https://developers.cloudflare.com"\n          target="_blank"\n          icon={ArrowSquareOutIcon}\n        >\n          Developer Docs\n        </DropdownMenu.LinkItem>\n      </DropdownMenu.Content>\n    </DropdownMenu>'], colors: ["bg-kumo-control", "bg-kumo-danger", "bg-kumo-hairline", "bg-kumo-tint", "ring-kumo-brand", "ring-kumo-line", "text-kumo-danger", "text-kumo-default"], subComponents: { Trigger: { name: "Trigger", description: "Trigger sub-component", props: {} }, Portal: { name: "Portal", description: "Portal sub-component", props: {} }, Positioner: { name: "Positioner", description: "Positioner sub-component", props: {} }, Popup: { name: "Popup", description: "Popup sub-component", props: {} }, Sub: { name: "Sub", description: "Sub sub-component (wraps DropdownMenuPrimitive)", props: {}, isPassThrough: true, baseComponent: "DropdownMenuPrimitive.SubmenuRoot" }, SubTrigger: { name: "SubTrigger", description: "SubTrigger sub-component", props: { icon: { type: "Icon", description: "Icon displayed before the label." }, inset: { type: "boolean", description: "Adds left padding to align with items that have icons." } } }, SubContent: { name: "SubContent", description: "SubContent sub-component", props: {} }, Content: { name: "Content", description: "Content sub-component", props: { align: { type: '"start" | "center" | "end"', description: "How to align the menu against the trigger. Override to `start` or `center` when needed.", default: '"end"' }, sideOffset: { type: "number", description: "Distance in pixels from the trigger.", default: "8" }, container: { type: "PortalContainer", description: "Container element for the portal. Use this to render inside a Shadow DOM or custom container." } } }, Item: { name: "Item", description: "Item sub-component", props: { icon: { type: "Icon | ReactNode", description: "Icon displayed before the label." }, variant: { type: '"default" | "danger"', description: "Visual style of the item.", default: '"default"' }, selected: { type: "boolean", description: "Shows a check mark indicator when true." }, inset: { type: "boolean", description: "Adds left padding to align with items that have icons." }, onClick: { type: "(event: React.MouseEvent) => void", description: "Callback when the item is clicked." }, closeOnClick: { type: "boolean", description: "Whether the menu closes after clicking this item.", default: "true" }, disabled: { type: "boolean", description: "When true, the item cannot be interacted with." } } }, LinkItem: { name: "LinkItem", description: "LinkItem sub-component", props: { href: { type: "string", description: "URL to navigate to when clicked." }, icon: { type: "Icon | ReactNode", description: "Icon displayed before the label." }, variant: { type: '"default" | "danger"', description: "Visual style of the item.", default: '"default"' }, inset: { type: "boolean", description: "Adds left padding to align with items that have icons." }, target: { type: "string", description: 'Link target attribute (e.g. "_blank" for new tab).' }, render: { type: "ReactElement | ((props, state) => ReactElement)", description: "Custom element to render as the link. Use to integrate with framework routers (e.g. Next.js Link)." } } }, CheckboxItem: { name: "CheckboxItem", description: "CheckboxItem sub-component", props: { checked: { type: "boolean", description: "Whether the item is checked." }, defaultChecked: { type: "boolean", description: "Whether the item is initially checked (uncontrolled).", default: "false" }, onCheckedChange: { type: "(checked: boolean, event: ChangeEventDetails) => void", description: "Callback when the checked state changes." }, closeOnClick: { type: "boolean", description: "Whether the menu closes after clicking this item.", default: "false" }, disabled: { type: "boolean", description: "When true, the item cannot be interacted with." } } }, RadioGroup: { name: "RadioGroup", description: "RadioGroup sub-component (wraps DropdownMenuPrimitive)", props: { value: { type: "any", description: "The controlled value of the currently selected radio item." }, defaultValue: { type: "any", description: "The initially selected value (uncontrolled)." }, onValueChange: { type: "(value: any, event: ChangeEventDetails) => void", description: "Callback when the selected value changes." }, disabled: { type: "boolean", description: "When true, all radio items in the group are disabled." } }, isPassThrough: true, baseComponent: "DropdownMenuPrimitive.RadioGroup" }, RadioItem: { name: "RadioItem", description: "RadioItem sub-component", props: { value: { type: "any", required: true, description: "The value of this radio item." }, icon: { type: "Icon | ReactNode", description: "Icon displayed before the label." }, inset: { type: "boolean", description: "Adds left padding to align with items that have icons." }, closeOnClick: { type: "boolean", description: "Whether the menu closes after clicking this item.", default: "false" }, disabled: { type: "boolean", description: "When true, the item cannot be interacted with." } } }, RadioItemIndicator: { name: "RadioItemIndicator", description: "RadioItemIndicator sub-component", props: {} }, Label: { name: "Label", description: "Label sub-component", props: { inset: { type: "boolean", description: "Adds left padding to align with items that have icons." } } }, Separator: { name: "Separator", description: "Separator sub-component", props: {} }, Shortcut: { name: "Shortcut", description: "Shortcut sub-component", props: {} }, Group: { name: "Group", description: "Group sub-component (wraps DropdownMenuPrimitive)", props: {}, isPassThrough: true, baseComponent: "DropdownMenuPrimitive.Group" } } }, Empty: { name: "Empty", type: "component", description: "Placeholder shown when a list, table, or page has no content to display.", importPath: "@cloudflare/kumo", category: "Display", props: { size: { type: "enum", optional: true, description: 'Size of the empty state container.\n- `"sm"` \u2014 Compact empty state for smaller containers\n- `"base"` \u2014 Default empty state size\n- `"lg"` \u2014 Large empty state for prominent placement', values: ["sm", "base", "lg"], descriptions: { sm: "Compact empty state for smaller containers", base: "Default empty state size", lg: "Large empty state for prominent placement" }, classes: { sm: "px-6 py-8 gap-4", base: "px-10 py-16 gap-6", lg: "px-12 py-20 gap-8" }, default: "base" }, icon: { type: "ReactNode", optional: true, description: "Decorative icon displayed above the title (e.g. from `@phosphor-icons/react`)." }, title: { type: "string", required: true, description: "Primary heading text for the empty state." }, description: { type: "string", optional: true, description: "Secondary description text displayed below the title." }, commandLine: { type: "string", optional: true, description: "Shell command displayed in a copyable code block." }, contents: { type: "ReactNode", optional: true, description: "Additional content (buttons, links) rendered below the description." }, className: { type: "string", optional: true, description: "Additional CSS classes merged via `cn()`." } }, examples: ['<Empty\n      icon={<PackageIcon size={48} />}\n      title="No packages found"\n      description="Get started by installing your first package."\n      commandLine="npm install @cloudflare/kumo"\n      contents={\n        <div className="flex items-center gap-2">\n          <Button icon={<CodeIcon />}>See examples</Button>\n          <Button icon={<GlobeIcon />} variant="primary">\n            View documentation\n          </Button>\n        </div>\n      }\n    />', '<div className="flex flex-col gap-8">\n      <div>\n        <p className="mb-2 text-sm text-kumo-subtle">Small</p>\n        <Empty\n          size="sm"\n          icon={<Database size={32} className="text-kumo-inactive" />}\n          title="No data available"\n          description="There is no data to display."\n        />\n      </div>\n      <div>\n        <p className="mb-2 text-sm text-kumo-subtle">Base</p>\n        <Empty\n          size="base"\n          icon={<Database size={48} className="text-kumo-inactive" />}\n          title="No data available"\n          description="There is no data to display."\n        />\n      </div>\n      <div>\n        <p className="mb-2 text-sm text-kumo-subtle">Large</p>\n        <Empty\n          size="lg"\n          icon={<Database size={64} className="text-kumo-inactive" />}\n          title="No data available"\n          description="There is no data to display."\n        />\n      </div>\n    </div>', '<Empty\n      icon={<FolderOpen size={48} className="text-kumo-inactive" />}\n      title="No projects found"\n      description="Get started by creating your first project using the command below."\n      commandLine="npm create kumo-project"\n    />', '<Empty\n      icon={<CloudSlash size={48} className="text-kumo-inactive" />}\n      title="No connection"\n      description="Unable to connect to the server. Please check your connection and try again."\n      contents={\n        <div className="flex gap-2">\n          <Button variant="primary">Retry</Button>\n          <Button variant="secondary">Go Back</Button>\n        </div>\n      }\n    />', '<Empty title="Nothing here" />', `<Empty
      title="No results found"
      description="Try adjusting your search or filter to find what you're looking for."
    />`], colors: ["bg-kumo-control", "bg-kumo-overlay", "border-kumo-fill", "ring-kumo-line", "text-kumo-default", "text-kumo-subtle", "text-kumo-success"] }, Field: { name: "Field", type: "component", description: "Form field wrapper that provides a label, optional description, and error display around any form control. Built on Base UI Field primitives.", importPath: "@cloudflare/kumo", category: "Input", props: { controlFirst: { type: "boolean", optional: true, description: "When `true`, places the control before the label (for checkbox/switch layouts)." }, children: { type: "ReactNode", optional: true, description: "The form control element(s) to wrap (Input, Select, Checkbox, etc.)." }, label: { type: "ReactNode", optional: true, description: "The label content \u2014 can be a string or any React node." }, required: { type: "boolean", optional: true, description: 'When explicitly `false`, shows gray "(optional)" text after the label. When `true` or `undefined`, no indicator is shown.' }, labelTooltip: { type: "ReactNode", optional: true, description: "Tooltip content displayed next to the label via an info icon." }, error: { type: "object", optional: true, description: "Validation error with a message and a browser `ValidityState` match key." }, description: { type: "ReactNode", optional: true, description: "Helper text displayed below the control (hidden when `error` is present)." }, hideLabel: { type: "boolean", optional: true, description: "When `true`, Field renders layout, description, and error but skips the `<label>` element. Use when the child component provides its own accessible label (e.g. Select uses Base UI's `Select.Label` to avoid hover/focus coupling from native `<label>`)." } }, examples: ['<Field\n      label="Email notifications"\n      description="Get an email when someone joins your team."\n      controlFirst\n    >\n      <Switch name="emailNotifications" />\n    </Field>'], colors: ["text-kumo-danger", "text-kumo-default", "text-kumo-subtle"] }, GlobeMap: { name: "GlobeMap", type: "component", description: "GlobeMap \u2014 an SVG orthographic globe with hatched land and geographic markers. Rendering is SVG-only and does not use WebGL.", importPath: "@cloudflare/kumo", category: "Data Visualization", props: { landColor: { type: "string", optional: true, description: "Stroke color for the hatched land. Defaults to the neutral Kumo map area color." }, landHatchSpacing: { type: "number", optional: true, description: "Spacing between land hatch lines in view-box pixels. Default: `10`." }, oceanColor: { type: "string", optional: true, description: "Fill behind the land and graticule. Default: the Kumo base surface." }, markers: { type: "GlobeMapMarker[]", optional: true, description: "Geographic points drawn above the land. Points fade at the horizon and back-facing points are hidden." }, markerColor: { type: "string", optional: true, description: "Default marker fill. Defaults to the Kumo chart blue." }, markerRadius: { type: "number", optional: true, description: "Default marker radius in view-box pixels. Default: `7`." }, defaultRotation: { type: "number[]", optional: true, description: "Initial globe rotation as `[longitude, latitude, roll]`." }, autoRotate: { type: "boolean", optional: true, description: "Continuously rotate the globe horizontally. Default: `false`." }, autoRotateSpeed: { type: "number", optional: true, description: "Horizontal auto-rotation speed in degrees per second. Default: `4`." }, showGraticule: { type: "boolean", optional: true, description: "Draw latitude and longitude guides. Default: `false`." }, showTooltip: { type: "boolean", optional: true, description: "Show the Kumo-styled marker tooltip. Default: `true`." }, height: { type: "number", optional: true, description: "Fixed component height. Otherwise the globe uses a square aspect ratio." }, className: { type: "string", optional: true }, isDarkMode: { type: "boolean", optional: true } }, examples: ['<div className="mx-auto max-w-xl">\n      <GlobeMap\n        markers={cloudflareAvailabilityLocations}\n        landColor="var(--text-color-kumo-inactive)"\n        landHatchSpacing={8}\n        oceanColor="transparent"\n        showGraticule\n        markerColor="var(--color-kumo-brand)"\n        markerRadius={8}\n        autoRotate\n        aria-label="Cloudflare availability locations"\n        isDarkMode={isDarkMode}\n      />\n    </div>'], colors: ["bg-kumo-base", "border-kumo-line", "text-kumo-default", "text-kumo-subtle"] }, Grid: { name: "Grid", type: "component", description: "Responsive CSS grid layout container with preset column configurations.", importPath: "@cloudflare/kumo", category: "Layout", props: { children: { type: "ReactNode", optional: true, description: "Grid items to render." }, className: { type: "string", optional: true, description: "Additional CSS classes merged via `cn()`." }, id: { type: "string", optional: true }, lang: { type: "string", optional: true }, title: { type: "string", optional: true }, mobileDivider: { type: "boolean", optional: true, description: 'Show dividers between grid items on mobile (only works with `"4up"` variant).' }, gap: { type: "enum", optional: true, description: 'Gap size between grid items.\n- `"none"` \u2014 No gap\n- `"sm"` \u2014 12px gap\n- `"base"` \u2014 Responsive gap (8px \u2192 24px \u2192 32px)\n- `"lg"` \u2014 32px gap', values: ["none", "sm", "base", "lg"], descriptions: { none: "No gap between grid items", sm: "Small gap between grid items", base: "Default responsive gap between grid items", lg: "Large gap between grid items" }, classes: { none: "gap-0", sm: "gap-3", base: "gap-2 md:gap-6 lg:gap-8", lg: "gap-8" }, default: "base" }, variant: { type: "enum", optional: true, description: 'Responsive column layout variant.\n- `"2up"` \u2014 1 col \u2192 2 cols at md\n- `"side-by-side"` \u2014 Always 2 cols\n- `"2-1"` \u2014 66%/33% split at md\n- `"1-2"` \u2014 33%/66% split at md\n- `"3up"` \u2014 1 \u2192 2 \u2192 3 cols\n- `"4up"` \u2014 1 \u2192 2 \u2192 3 \u2192 4 cols\n- `"6up"` \u2014 2 \u2192 3 \u2192 4 \u2192 6 cols\n- `"1-2-4up"` \u2014 1 \u2192 2 \u2192 4 cols', values: ["2up", "side-by-side", "2-1", "1-2", "1-3up", "3up", "4up", "6up", "1-2-4up"], descriptions: { "2up": "Grid items stack on small screens, display side-by-side on medium screens and up", "side-by-side": "Grid items always displayed side-by-side", "2-1": "Two-thirds / one-third split (66%/33%) on medium screens and up", "1-2": "One-third / two-thirds split (33%/66%) on medium screens and up", "1-3up": "Grid items stack on small screens, expand to 3 across on large screens", "3up": "Grid items stack on small screens, 2 across on medium, 3 across on large", "4up": "Grid items stack on small screens, progressively increase columns at larger breakpoints", "6up": "Grid items start at 2 across, expand to 6 across on XL", "1-2-4up": "Grid items stack on small screens, 2 across on medium, 4 across on large" }, classes: { "2up": "grid-cols-1 md:grid-cols-2", "side-by-side": "grid-cols-2", "2-1": "grid-cols-1 md:grid-cols-[2fr_1fr]", "1-2": "grid-cols-1 md:grid-cols-[1fr_2fr]", "1-3up": "grid-cols-1 lg:grid-cols-3", "3up": "grid-cols-1 md:grid-cols-2 lg:grid-cols-3", "4up": "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4", "6up": "grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6", "1-2-4up": "grid-cols-1 md:grid-cols-2 lg:grid-cols-4" } } }, examples: ['<Grid variant="2up" gap="base">\n      <GridItem>\n        <Surface className="rounded-lg p-4">\n          <Text bold>Item 1</Text>\n          <div className="mt-1">\n            <Text variant="secondary">First grid item</Text>\n          </div>\n        </Surface>\n      </GridItem>\n      <GridItem>\n        <Surface className="rounded-lg p-4">\n          <Text bold>Item 2</Text>\n          <div className="mt-1">\n            <Text variant="secondary">Second grid item</Text>\n          </div>\n        </Surface>\n      </GridItem>\n    </Grid>', '<div className="flex flex-col gap-8">\n      <div>\n        <p className="mb-2 text-kumo-subtle">variant="2up"</p>\n        <Grid variant="2up" gap="sm">\n          <GridItem>\n            <Surface className="rounded-lg p-4 text-center">\n              <Text>1</Text>\n            </Surface>\n          </GridItem>\n          <GridItem>\n            <Surface className="rounded-lg p-4 text-center">\n              <Text>2</Text>\n            </Surface>\n          </GridItem>\n        </Grid>\n      </div>\n\n      <div>\n        <p className="mb-2 text-kumo-subtle">variant="3up"</p>\n        <Grid variant="3up" gap="sm">\n          <GridItem>\n            <Surface className="rounded-lg p-4 text-center">\n              <Text>1</Text>\n            </Surface>\n          </GridItem>\n          <GridItem>\n            <Surface className="rounded-lg p-4 text-center">\n              <Text>2</Text>\n            </Surface>\n          </GridItem>\n          <GridItem>\n            <Surface className="rounded-lg p-4 text-center">\n              <Text>3</Text>\n            </Surface>\n          </GridItem>\n        </Grid>\n      </div>\n\n      <div>\n        <p className="mb-2 text-kumo-subtle">variant="4up"</p>\n        <Grid variant="4up" gap="sm">\n          <GridItem>\n            <Surface className="rounded-lg p-4 text-center">\n              <Text>1</Text>\n            </Surface>\n          </GridItem>\n          <GridItem>\n            <Surface className="rounded-lg p-4 text-center">\n              <Text>2</Text>\n            </Surface>\n          </GridItem>\n          <GridItem>\n            <Surface className="rounded-lg p-4 text-center">\n              <Text>3</Text>\n            </Surface>\n          </GridItem>\n          <GridItem>\n            <Surface className="rounded-lg p-4 text-center">\n              <Text>4</Text>\n            </Surface>\n          </GridItem>\n        </Grid>\n      </div>\n    </div>', '<div className="flex flex-col gap-8">\n      <div>\n        <p className="mb-2 text-kumo-subtle">variant="2-1" (66% / 33%)</p>\n        <Grid variant="2-1" gap="sm">\n          <GridItem>\n            <Surface className="rounded-lg p-4">\n              <Text bold>Main Content</Text>\n              <div className="mt-1">\n                <Text variant="secondary">Two-thirds width</Text>\n              </div>\n            </Surface>\n          </GridItem>\n          <GridItem>\n            <Surface className="rounded-lg p-4">\n              <Text bold>Sidebar</Text>\n              <div className="mt-1">\n                <Text variant="secondary">One-third width</Text>\n              </div>\n            </Surface>\n          </GridItem>\n        </Grid>\n      </div>\n\n      <div>\n        <p className="mb-2 text-kumo-subtle">variant="1-2" (33% / 66%)</p>\n        <Grid variant="1-2" gap="sm">\n          <GridItem>\n            <Surface className="rounded-lg p-4">\n              <Text bold>Sidebar</Text>\n              <div className="mt-1">\n                <Text variant="secondary">One-third width</Text>\n              </div>\n            </Surface>\n          </GridItem>\n          <GridItem>\n            <Surface className="rounded-lg p-4">\n              <Text bold>Main Content</Text>\n              <div className="mt-1">\n                <Text variant="secondary">Two-thirds width</Text>\n              </div>\n            </Surface>\n          </GridItem>\n        </Grid>\n      </div>\n    </div>', '<div className="flex flex-col gap-8">\n      <div>\n        <p className="mb-2 text-kumo-subtle">gap="none"</p>\n        <Grid variant="side-by-side" gap="none">\n          <GridItem>\n            <Surface className="rounded-lg p-4 text-center">\n              <Text>1</Text>\n            </Surface>\n          </GridItem>\n          <GridItem>\n            <Surface className="rounded-lg p-4 text-center">\n              <Text>2</Text>\n            </Surface>\n          </GridItem>\n        </Grid>\n      </div>\n\n      <div>\n        <p className="mb-2 text-kumo-subtle">gap="sm"</p>\n        <Grid variant="side-by-side" gap="sm">\n          <GridItem>\n            <Surface className="rounded-lg p-4 text-center">\n              <Text>1</Text>\n            </Surface>\n          </GridItem>\n          <GridItem>\n            <Surface className="rounded-lg p-4 text-center">\n              <Text>2</Text>\n            </Surface>\n          </GridItem>\n        </Grid>\n      </div>\n\n      <div>\n        <p className="mb-2 text-kumo-subtle">\n          gap="base" (default, responsive)\n        </p>\n        <Grid variant="side-by-side" gap="base">\n          <GridItem>\n            <Surface className="rounded-lg p-4 text-center">\n              <Text>1</Text>\n            </Surface>\n          </GridItem>\n          <GridItem>\n            <Surface className="rounded-lg p-4 text-center">\n              <Text>2</Text>\n            </Surface>\n          </GridItem>\n        </Grid>\n      </div>\n\n      <div>\n        <p className="mb-2 text-kumo-subtle">gap="lg"</p>\n        <Grid variant="side-by-side" gap="lg">\n          <GridItem>\n            <Surface className="rounded-lg p-4 text-center">\n              <Text>1</Text>\n            </Surface>\n          </GridItem>\n          <GridItem>\n            <Surface className="rounded-lg p-4 text-center">\n              <Text>2</Text>\n            </Surface>\n          </GridItem>\n        </Grid>\n      </div>\n    </div>', '<Grid variant="4up" gap="base" mobileDivider>\n      <GridItem>\n        <Surface className="rounded-lg p-4">\n          <Text bold>Item 1</Text>\n          <div className="mt-1">\n            <Text variant="secondary">Has divider on mobile</Text>\n          </div>\n        </Surface>\n      </GridItem>\n      <GridItem>\n        <Surface className="rounded-lg p-4">\n          <Text bold>Item 2</Text>\n          <div className="mt-1">\n            <Text variant="secondary">Has divider on mobile</Text>\n          </div>\n        </Surface>\n      </GridItem>\n      <GridItem>\n        <Surface className="rounded-lg p-4">\n          <Text bold>Item 3</Text>\n          <div className="mt-1">\n            <Text variant="secondary">Has divider on mobile</Text>\n          </div>\n        </Surface>\n      </GridItem>\n      <GridItem>\n        <Surface className="rounded-lg p-4">\n          <Text bold>Item 4</Text>\n          <div className="mt-1">\n            <Text variant="secondary">Has divider on mobile</Text>\n          </div>\n        </Surface>\n      </GridItem>\n    </Grid>'], colors: ["border-kumo-hairline"] }, InlineCopyText: { name: "InlineCopyText", type: "component", description: "Compact, borderless copy control for IDs and other short values displayed inline or inside dense table cells.", importPath: "@cloudflare/kumo", category: "Action", props: { labels: { type: "InlineCopyTextLabels", optional: true, description: "Accessible labels for localization." }, children: { type: "ReactNode", optional: true, description: "Content to display. String children are copied unless `value` is provided." }, value: { type: "string", optional: true, description: "The value to copy. Required when `children` is not a string." }, size: { type: '"xs" | "sm" | "base" | "lg"', optional: true, description: "Text size. Supported values depend on the text variant." }, bold: { type: "boolean", optional: true, description: "Whether to use medium font weight. Only applies to body text variants." }, as: { type: "enum", optional: true, description: 'The HTML element to render. Accepts headings (`"h1"`\u2013`"h6"`), block text (`"p"`, `"pre"`), inline text (`"span"`, `"code"`, `"em"`, `"strong"`, `"small"`, `"abbr"`, `"time"`), form-related (`"label"`, `"legend"`), list/definition (`"dt"`, `"dd"`, `"li"`), and `"figcaption"`.\n\n- **Optional** for `"heading"` (defaults to `"span"`). Pass the heading   element that reflects this text\'s place in the document outline.\n- **Required** for deprecated heading variants (`"heading1"`,   `"heading2"`, `"heading3"`).\n- **Optional** for body variants (defaults to `"p"`) and monospace   variants (defaults to `"span"`).', values: ["h1", "h2", "h3", "h4", "h5", "h6", "p", "span", "label", "dt", "dd", "li", "figcaption", "legend", "pre", "code", "em", "strong", "small", "abbr", "time"] }, truncate: { type: "boolean", optional: true, description: "Whether to truncate overflowing text with an ellipsis. Adds `truncate min-w-0` classes." }, disabled: { type: "boolean", optional: true }, name: { type: "string", optional: true }, type: { type: "enum", optional: true, values: ["submit", "reset", "button"] }, className: { type: "string", optional: true }, id: { type: "string", optional: true }, lang: { type: "string", optional: true }, title: { type: "string", optional: true }, variant: { type: '"body" | "secondary" | "success" | "error" | "mono" | "mono-secondary"', optional: true, description: "Text style variant. Supports every Text variant except heading variants.", values: ["body", "secondary", "success", "error", "mono", "mono-secondary"], default: '"mono-secondary"' } }, examples: ['<InlineCopyText\n      labels={{ copyAction: "Copy database ID", copied: "Database ID copied" }}\n    >\n      f86b3f10-32e9-4db7-ae95-84a1b2c3d4e5\n    </InlineCopyText>', '<div className="group flex w-full max-w-xl items-center justify-between gap-4 rounded-lg bg-kumo-base px-4 py-3 ring ring-kumo-line">\n      <span className="min-w-0 truncate text-sm text-kumo-default">\n        Production database\n      </span>\n      <InlineCopyText\n        labels={{\n          copyAction: "Copy database ID",\n          copied: "Database ID copied",\n        }}\n      >\n        f86b3f10-32e9-4db7-ae95-84a1b2c3d4e5\n      </InlineCopyText>\n    </div>', '<InlineCopyText\n      value="f86b3f10-32e9-4db7-ae95-84a1b2c3d4e5"\n      variant="body"\n      labels={{ copyAction: "Copy database ID", copied: "Database ID copied" }}\n    >\n      <span>\n        Database ID: <strong>f86b3f10\u2026</strong>\n      </span>\n    </InlineCopyText>'], colors: ["ring-kumo-brand", "text-kumo-default"], styling: { baseClasses: "group/inline-copy flex min-w-0 max-w-full cursor-pointer items-center gap-1 rounded-xs border-0 bg-transparent p-0 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-kumo-brand" } }, Input: { name: "Input", type: "component", description: "Input component", importPath: "@cloudflare/kumo", category: "Input", props: { label: { type: "ReactNode", optional: true, description: "Label content for the input (enables Field wrapper) - can be a string or any React node" }, labelTooltip: { type: "ReactNode", optional: true, description: "Tooltip content to display next to the label via an info icon" }, description: { type: "ReactNode", optional: true, description: "Helper text displayed below the input" }, error: { type: "string | object", optional: true, description: "Error message or validation error object" }, passwordManagerIgnore: { type: "boolean", optional: true, description: "Suppress browser extension password manager overlays on non-credential inputs." }, size: { type: "enum", optional: true, description: 'Input size.\n- `"xs"` \u2014 Extra small for compact UIs\n- `"sm"` \u2014 Small for secondary fields\n- `"base"` \u2014 Default size\n- `"lg"` \u2014 Large for prominent fields', values: ["xs", "sm", "base", "lg"], descriptions: { xs: "Extra small input for compact UIs", sm: "Small input for secondary fields", base: "Default input size", lg: "Large input for prominent fields" }, classes: { xs: "h-5 gap-1 rounded-sm px-1.5 text-xs", sm: "h-6.5 gap-1 rounded-md px-2 text-xs", base: "h-9 gap-1.5 rounded-lg px-3 text-base", lg: "h-10 gap-2 rounded-lg px-4 text-base" }, default: "base" }, variant: { type: "enum", optional: true, description: 'Visual variant.\n- `"default"` \u2014 Standard input\n- `"error"` \u2014 Error state for validation failures', values: ["default", "error"], descriptions: { default: "Default input appearance", error: "Error state for validation failures" }, classes: { default: "focus:ring-kumo-focus/50 focus:ring-[1.5px]", error: "!ring-kumo-danger focus:ring-kumo-danger/50 focus:ring-[1.5px]" }, stateClasses: { default: { focus: "focus:ring-kumo-focus/50 focus:ring-[1.5px]" }, error: { focus: "focus:ring-kumo-danger/50 focus:ring-[1.5px]" } }, default: "default" } }, examples: [`<Input
      label="Email"
      placeholder="you@example.com"
      description="We'll never share your email"
    />`, '<Input\n      label="Username"\n      placeholder="Choose a username"\n      description="3-20 characters, alphanumeric only"\n    />', '<Input\n      label="Email"\n      placeholder="you@example.com"\n      value="invalid-email"\n      error="Please enter a valid email address"\n    />', '<Input\n      label="Password"\n      type="password"\n      value="short"\n      error={{\n        message: "Password must be at least 8 characters",\n        match: "tooShort",\n      }}\n      minLength={8}\n    />', '<div className="flex flex-col gap-4">\n      <Input size="xs" label="Extra Small" placeholder="Extra small input" />\n      <Input size="sm" label="Small" placeholder="Small input" />\n      <Input label="Base" placeholder="Base input (default)" />\n      <Input size="lg" label="Large" placeholder="Large input" />\n    </div>', '<Input label="Disabled field" placeholder="Cannot edit" disabled />', '<Input placeholder="Search..." aria-label="Search products" />', '<div className="flex flex-col gap-4">\n      <Input\n        aria-label="Hostname"\n        placeholder="example.com"\n        value="not a host"\n        error="Please enter a valid hostname"\n      />\n      <Input\n        aria-label="Path"\n        placeholder="/api/v1/users"\n        value="missing-slash"\n        error={{ message: "Path must start with /", match: true }}\n      />\n    </div>', '<div className="flex flex-col gap-4">\n      <Input\n        label="API Key (default)"\n        type="password"\n        placeholder="sk_live_..."\n      />\n      <Input\n        label="API Key (passwordManagerIgnore)"\n        type="password"\n        placeholder="sk_live_..."\n        passwordManagerIgnore\n      />\n    </div>', '<div className="flex flex-col gap-4">\n      <Input type="email" label="Email" placeholder="you@example.com" />\n      <Input type="password" label="Password" placeholder="\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" />\n      <Input type="number" label="Age" placeholder="18" />\n      <Input type="tel" label="Phone" placeholder="+1 (555) 000-0000" />\n    </div>', '<Input\n      label="Phone Number"\n      required={false}\n      placeholder="+1 (555) 000-0000"\n    />', '<Input\n      label="API Key"\n      labelTooltip="Find this in your dashboard under Settings > API Keys"\n      placeholder="sk_live_..."\n    />', '<Input\n      label={\n        <span>\n          Email for <strong>billing</strong>\n        </span>\n      }\n      required\n      placeholder="billing@company.com"\n      type="email"\n    />', '<Input\n      label="With onChange"\n      placeholder="Type something..."\n      description={value ? `Value: ${value}` : "Uses e.target.value"}\n      value={value}\n      onChange={(e) => setValue(e.target.value)}\n    />', '<Input\n      label="With onValueChange"\n      placeholder="Type something..."\n      description={value ? `Value: ${value}` : "Receives the value directly"}\n      value={value}\n      onValueChange={(v) => setValue(v)}\n    />'], colors: ["bg-kumo-control", "ring-kumo-danger", "ring-kumo-focus", "ring-kumo-line", "text-kumo-default", "text-kumo-inactive"], styling: { dimensions: { xs: { height: 20, paddingX: 6, fontSize: 12, borderRadius: 2, width: 160 }, sm: { height: 26, paddingX: 8, fontSize: 12, borderRadius: 6, width: 200 }, base: { height: 36, paddingX: 12, fontSize: 16, borderRadius: 8, width: 280 }, lg: { height: 40, paddingX: 16, fontSize: 16, borderRadius: 8, width: 320 } }, baseTokens: { background: "color-secondary", text: "text-color-surface", placeholder: "text-color-muted", ring: "color-border" }, stateTokens: { focus: { ring: "color-active" }, error: { ring: "color-error" }, disabled: { opacity: 0.5, text: "text-color-muted" } } } }, InputGroup: { name: "InputGroup", type: "component", description: "InputGroup component", importPath: "@cloudflare/kumo", category: "Input", props: { label: { type: "ReactNode", optional: true, description: "The label content \u2014 can be a string or any React node." }, description: { type: "ReactNode", optional: true, description: "Helper text displayed below the control (hidden when `error` is present)." }, error: { type: "object", optional: true, description: "Validation error with a message and a browser `ValidityState` match key." }, required: { type: "boolean", optional: true, description: 'When explicitly `false`, shows gray "(optional)" text after the label. When `true` or `undefined`, no indicator is shown.' }, labelTooltip: { type: "ReactNode", optional: true, description: "Tooltip content displayed next to the label via an info icon." }, children: { type: "ReactNode", optional: true }, className: { type: "string", optional: true }, id: { type: "string", optional: true }, lang: { type: "string", optional: true }, title: { type: "string", optional: true }, size: { type: "enum", optional: true, values: ["xs", "sm", "base", "lg"], descriptions: { xs: "Extra small size.", sm: "Small size.", base: "Default size.", lg: "Large size." }, classes: { xs: "h-6 text-xs", sm: "h-7 text-xs", base: "h-9 text-base", lg: "h-11 text-base" }, default: "base" }, disabled: { type: "boolean", optional: true } }, examples: ['<div className="w-full max-w-2xs">\n      <InputGroup>\n        <InputGroup.Input\n          maxLength={20}\n          onChange={handleChange}\n          value={value}\n        />\n        <InputGroup.Suffix>.workers.dev</InputGroup.Suffix>\n        {status !== "idle" && (\n          <InputGroup.Addon align="end">\n            {status === "loading" ? (\n              <Loader />\n            ) : (\n              <CheckCircleIcon weight="duotone" className="text-kumo-success" />\n            )}\n          </InputGroup.Addon>\n        )}\n      </InputGroup>\n    </div>', '<InputGroup className="w-full max-w-3xs">\n      <InputGroup.Addon>\n        <LinkIcon />\n      </InputGroup.Addon>\n      <InputGroup.Input placeholder="Paste a link..." aria-label="Link" />\n    </InputGroup>', '<div className="flex flex-col gap-4">\n      <InputGroup className="w-full max-w-3xs">\n        <InputGroup.Addon>@</InputGroup.Addon>\n        <InputGroup.Input placeholder="username" aria-label="Username" />\n      </InputGroup>\n\n      <InputGroup className="w-full max-w-3xs">\n        <InputGroup.Input placeholder="email" aria-label="Email" />\n        <InputGroup.Addon align="end">@example.com</InputGroup.Addon>\n      </InputGroup>\n\n      <InputGroup className="w-full max-w-3xs">\n        <InputGroup.Addon>/api/</InputGroup.Addon>\n        <InputGroup.Input placeholder="endpoint" aria-label="API path" />\n        <InputGroup.Addon align="end">.json</InputGroup.Addon>\n      </InputGroup>\n    </div>', '<div className="flex flex-col gap-4">\n      <InputGroup className="w-full max-w-3xs">\n        <InputGroup.Input\n          type={show ? "text" : "password"}\n          defaultValue="password"\n          aria-label="Password"\n        />\n        <InputGroup.Addon align="end">\n          <InputGroup.Button\n            shape="square"\n            className="text-kumo-subtle"\n            icon={show ? EyeSlashIcon : EyeIcon}\n            aria-label={show ? "Hide password" : "Show password"}\n            onClick={() => setShow(!show)}\n          />\n        </InputGroup.Addon>\n      </InputGroup>\n\n      <InputGroup className="w-full max-w-3xs">\n        <InputGroup.Addon>\n          <MagnifyingGlassIcon />\n        </InputGroup.Addon>\n        <InputGroup.Input\n          value={searchValue}\n          placeholder="Search"\n          aria-label="Search"\n          onChange={(e) => setSearchValue(e.target.value)}\n        />\n        {searchValue && (\n          <InputGroup.Addon align="end" className="pr-1">\n            <InputGroup.Button\n              shape="square"\n              icon={XIcon}\n              aria-label="Clear search"\n              onClick={() => setSearchValue("")}\n            />\n          </InputGroup.Addon>\n        )}\n        <InputGroup.Button variant="secondary" onClick={() => {}}>\n          Search\n        </InputGroup.Button>\n      </InputGroup>\n    </div>', '<InputGroup className="w-full max-w-2xs">\n      <InputGroup.Addon>\n        <MagnifyingGlassIcon />\n      </InputGroup.Addon>\n      <InputGroup.Input\n        placeholder="Search with query language..."\n        aria-label="Search"\n      />\n      <InputGroup.Addon align="end">\n        <InputGroup.Button\n          shape="square"\n          className="text-kumo-subtle"\n          icon={QuestionIcon}\n          aria-label="Query language help"\n          tooltip="Query language help"\n          onClick={() => {}}\n        />\n      </InputGroup.Addon>\n    </InputGroup>', '<InputGroup className="w-full max-w-3xs">\n      <InputGroup.Addon>\n        <MagnifyingGlassIcon />\n      </InputGroup.Addon>\n      <InputGroup.Input placeholder="Search..." aria-label="Search" />\n      <InputGroup.Addon align="end">\n        <kbd className="border-none! bg-none!">\u2318K</kbd>\n      </InputGroup.Addon>\n    </InputGroup>', '<InputGroup className="w-full max-w-3xs">\n      <InputGroup.Input defaultValue="kumo" aria-label="kumo" />\n      <InputGroup.Addon align="end">\n        <Loader />\n      </InputGroup.Addon>\n    </InputGroup>', '<div className="flex w-full max-w-2xs flex-col gap-4">\n      <InputGroup label="Subdomain">\n        <InputGroup.Input\n          aria-label="Subdomain"\n          defaultValue="kumo"\n          maxLength={20}\n        />\n        <InputGroup.Suffix>.workers.dev</InputGroup.Suffix>\n        <InputGroup.Addon align="end">\n          <CheckCircleIcon weight="duotone" className="text-kumo-success" />\n        </InputGroup.Addon>\n      </InputGroup>\n\n      <InputGroup\n        label="Subdomain"\n        error={{ message: "This subdomain is unavailable", match: true }}\n      >\n        <InputGroup.Input\n          aria-label="Subdomain"\n          defaultValue="kumo"\n          maxLength={20}\n        />\n        <InputGroup.Suffix>.workers.dev</InputGroup.Suffix>\n        <InputGroup.Addon align="end">\n          <XCircleIcon weight="duotone" className="text-kumo-danger" />\n        </InputGroup.Addon>\n      </InputGroup>\n    </div>', '<div className="flex w-full max-w-3xs flex-col gap-4">\n      <InputGroup size="xs" label="Extra Small">\n        <InputGroup.Addon>\n          <MagnifyingGlassIcon />\n        </InputGroup.Addon>\n        <InputGroup.Input placeholder="Extra small input" />\n        <InputGroup.Addon align="end">\n          <InputGroup.Button\n            className="text-kumo-subtle"\n            icon={QuestionIcon}\n            shape="square"\n            aria-label="Help"\n          />\n        </InputGroup.Addon>\n      </InputGroup>\n\n      <InputGroup size="sm" label="Small">\n        <InputGroup.Addon>\n          <MagnifyingGlassIcon />\n        </InputGroup.Addon>\n        <InputGroup.Input placeholder="Small input" />\n        <InputGroup.Addon align="end">\n          <InputGroup.Button\n            className="text-kumo-subtle"\n            icon={QuestionIcon}\n            shape="square"\n            aria-label="Help"\n          />\n        </InputGroup.Addon>\n      </InputGroup>\n\n      <InputGroup label="Base (default)">\n        <InputGroup.Addon>\n          <MagnifyingGlassIcon />\n        </InputGroup.Addon>\n        <InputGroup.Input placeholder="Base input" />\n        <InputGroup.Addon align="end">\n          <InputGroup.Button\n            className="text-kumo-subtle"\n            icon={QuestionIcon}\n            shape="square"\n            aria-label="Help"\n          />\n        </InputGroup.Addon>\n      </InputGroup>\n\n      <InputGroup size="lg" label="Large">\n        <InputGroup.Addon>\n          <MagnifyingGlassIcon />\n        </InputGroup.Addon>\n        <InputGroup.Input placeholder="Large input" />\n        <InputGroup.Addon align="end">\n          <InputGroup.Button\n            className="text-kumo-subtle"\n            icon={QuestionIcon}\n            shape="square"\n            aria-label="Help"\n          />\n        </InputGroup.Addon>\n      </InputGroup>\n    </div>', '<div className="flex w-full max-w-3xs flex-col gap-4">\n      <InputGroup\n        label="Error State"\n        error={{ message: "Please enter a valid email address", match: true }}\n      >\n        <InputGroup.Input type="email" defaultValue="invalid-email" />\n        <InputGroup.Addon align="end">@example.com</InputGroup.Addon>\n      </InputGroup>\n\n      <InputGroup label="Disabled" disabled>\n        <InputGroup.Addon>\n          <MagnifyingGlassIcon />\n        </InputGroup.Addon>\n        <InputGroup.Input placeholder="Search..." />\n      </InputGroup>\n\n      <InputGroup label="Optional Field" required={false}>\n        <InputGroup.Addon>$</InputGroup.Addon>\n        <InputGroup.Input placeholder="0.00" />\n      </InputGroup>\n\n      <InputGroup\n        label="With Description"\n        description="Must be at least 8 characters"\n        labelTooltip="Your password is stored securely"\n      >\n        <InputGroup.Input\n          type={show ? "text" : "password"}\n          placeholder="Password"\n        />\n        <InputGroup.Addon align="end">\n          <InputGroup.Button\n            shape="square"\n            className="text-kumo-subtle"\n            icon={show ? EyeSlashIcon : EyeIcon}\n            aria-label={show ? "Hide password" : "Show password"}\n            onClick={() => setShow(!show)}\n          />\n        </InputGroup.Addon>\n      </InputGroup>\n    </div>'], colors: ["border-kumo-focus", "border-kumo-line", "ring-kumo-danger", "ring-kumo-focus", "ring-kumo-line"], subComponents: { Input: { name: "Input", description: "Input sub-component", props: {} }, Button: { name: "Button", description: "Button sub-component", props: { tooltip: { type: "ReactNode", description: "When provided, wraps the button in a Tooltip. Automatically sets aria-label from a string value." }, tooltipSide: { type: '"top" | "right" | "bottom" | "left"', description: "Preferred side for the tooltip popup.", default: '"bottom"' }, variant: { type: '"primary" | "secondary" | "ghost" | "destructive" | "secondary-destructive" | "outline"', description: "Button visual style. Defaults to ghost.", default: '"ghost"' }, size: { type: '"xs" | "sm" | "base" | "lg"', description: "Button size.", default: '"sm"' } } }, Addon: { name: "Addon", description: "Addon sub-component", props: { align: { type: '"start" | "end"', description: "Position relative to the input.", default: '"start"' }, className: { type: "string", description: "Additional CSS classes." } } }, Suffix: { name: "Suffix", description: "Suffix sub-component", props: { className: { type: "string", description: "Additional CSS classes." } } }, Label: { name: "Label", description: "Label sub-component", props: {} }, Description: { name: "Description", description: "Description sub-component", props: {} } } }, Label: { name: "Label", type: "component", description: "Label component for form fields.", importPath: "@cloudflare/kumo", category: "Input", props: { children: { type: "ReactNode", optional: true, description: "The label content \u2014 can be a string or any React node." }, showOptional: { type: "boolean", optional: true, description: 'When `true`, shows gray "(optional)" text after the label.' }, optionalLabel: { type: "ReactNode", optional: true, description: "Content shown when `showOptional` is `true`." }, tooltip: { type: "ReactNode", optional: true, description: "Tooltip content displayed next to the label via an info icon." }, tooltipAriaLabel: { type: "string", optional: true, description: "Accessible label for the tooltip button." }, className: { type: "string", optional: true, description: "Additional CSS classes merged via `cn()`." }, htmlFor: { type: "string", optional: true, description: "The id of the form element this label is associated with" }, asContent: { type: "boolean", optional: true, description: "When true, only renders the inline content (indicators, tooltip) without the outer label element with font styling. Useful when composed inside another label element that already provides the text styling." } }, examples: ['<div className="flex flex-col gap-4">\n      <Label>Default Label</Label>\n      <Label showOptional>Optional Label</Label>\n      <Label tooltip="More information about this field">\n        Label with Tooltip\n      </Label>\n      <KumoLocaleProvider\n        translations={{\n          label: {\n            optional: "(opcional)",\n            tooltip: "Mais informa\xE7\xF5es",\n          },\n        }}\n      >\n        <Label showOptional>R\xF3tulo traduzido</Label>\n        <Label tooltip="Mais informa\xE7\xF5es sobre este campo">\n          R\xF3tulo com dica\n        </Label>\n      </KumoLocaleProvider>\n    </div>', '<Input label="Phone Number" required={false} placeholder="+1 555-0000" />', '<Input\n      label="API Key"\n      labelTooltip="Find this in your dashboard settings under API > Keys"\n      placeholder="sk_live_..."\n    />', "<Checkbox\n      label={\n        <span>\n          I agree to the <strong>Terms of Service</strong>\n        </span>\n      }\n    />", `<div className="flex max-w-md flex-col gap-4">
      <Input label="Full Name" placeholder="John Doe" />
      <Input
        label="Email"
        labelTooltip="We'll send your receipt here"
        placeholder="john@example.com"
        type="email"
      />
      <Input label="Company" required={false} placeholder="Acme Inc." />
      <Select label="Country" placeholder="Select a country">
        <Select.Option value="us">United States</Select.Option>
        <Select.Option value="uk">United Kingdom</Select.Option>
        <Select.Option value="ca">Canada</Select.Option>
      </Select>
    </div>`, '<div className="flex flex-col gap-3">\n      <Label>Default</Label>\n      <Label showOptional>Optional</Label>\n      <Label tooltip="Important field">With Tooltip</Label>\n    </div>'], colors: ["text-kumo-default", "text-kumo-subtle"] }, LayerCard: { name: "LayerCard", type: "component", description: "LayerCard component", importPath: "@cloudflare/kumo", category: "Display", props: { render: { type: "ReactNode", optional: true, description: "Allows you to replace the component's HTML element with a different tag, or compose it with another component.\n\nAccepts a `ReactElement` or a function that returns the element to render." }, children: { type: "ReactNode", optional: true }, className: { type: "string", optional: true }, id: { type: "string", optional: true }, lang: { type: "string", optional: true }, title: { type: "string", optional: true } }, examples: ['<LayerCard>\n      <LayerCard.Secondary className="flex items-center justify-between">\n        <div>Next Steps</div>\n        <Button\n          variant="ghost"\n          size="sm"\n          shape="square"\n          aria-label="Go to next steps"\n        >\n          <ArrowRightIcon size={16} />\n        </Button>\n      </LayerCard.Secondary>\n\n      <LayerCard.Primary>Get started with Kumo</LayerCard.Primary>\n    </LayerCard>', '<LayerCard className="w-[250px]">\n      <LayerCard.Secondary>Getting Started</LayerCard.Secondary>\n      <LayerCard.Primary>\n        <p className="text-sm text-kumo-subtle">\n          Quick start guide for new users\n        </p>\n      </LayerCard.Primary>\n    </LayerCard>', '<LayerCard className="w-[250px] p-4">\n      <p className="text-sm text-kumo-subtle">\n        Quick start guide for new users\n      </p>\n    </LayerCard>', '<LayerCard className="w-[250px]">\n      <LayerCard.Secondary data-testid="card-header">\n        Getting Started\n      </LayerCard.Secondary>\n      <LayerCard.Primary data-testid="card-body">\n        <p className="text-sm text-kumo-subtle">\n          Quick start guide for new users\n        </p>\n      </LayerCard.Primary>\n    </LayerCard>', '<div className="flex gap-4">\n      <LayerCard className="w-[200px]">\n        <LayerCard.Secondary>Components</LayerCard.Secondary>\n        <LayerCard.Primary>\n          <p className="text-sm">Browse all components</p>\n        </LayerCard.Primary>\n      </LayerCard>\n      <LayerCard className="w-[200px]">\n        <LayerCard.Secondary>Examples</LayerCard.Secondary>\n        <LayerCard.Primary>\n          <p className="text-sm">View code examples</p>\n        </LayerCard.Primary>\n      </LayerCard>\n    </div>'], colors: ["bg-kumo-base", "bg-kumo-elevated", "ring-kumo-fill", "ring-kumo-hairline", "ring-kumo-line", "text-kumo-subtle"], subComponents: { Primary: { name: "Primary", description: "Primary sub-component", props: {} }, Secondary: { name: "Secondary", description: "Secondary sub-component", props: {} } }, styling: { container: { width: 280, borderRadius: 8 }, secondary: { paddingX: 8, paddingY: 8, gap: 8, fontSize: 16, fontWeight: 500 }, primary: { paddingX: 16, paddingY: 16, paddingRight: 12, gap: 8, fontSize: 16, fontWeight: 400, borderRadius: 8 } } }, LayerDialog: { name: "LayerDialog", type: "component", description: "LayerDialog component", importPath: "@cloudflare/kumo", category: "Overlay", props: { dismissDisabled: { type: "boolean", optional: true, description: "Prevent every user-initiated dismissal while dialog work is pending." } }, examples: ["<LayerDialog.Root>\n      <LayerDialog.Trigger\n        render={(props) => <Button {...props}>Open keyboard shortcuts</Button>}\n      />\n      <LayerDialog.Content>\n        <LayerDialog.Title>Keyboard shortcuts</LayerDialog.Title>\n        <LayerDialog.Description>\n          Browse available shortcuts without changing a setting.\n        </LayerDialog.Description>\n        <LayerDialog.Body>\n          <LongContent />\n        </LayerDialog.Body>\n      </LayerDialog.Content>\n    </LayerDialog.Root>", '<LayerDialog.Root>\n      <LayerDialog.Trigger\n        render={(props) => <Button {...props}>Open settings</Button>}\n      />\n      <LayerDialog.Content>\n        <LayerDialog.Title>Configure custom hostname</LayerDialog.Title>\n        <LayerDialog.Description>\n          Route requests for this hostname to your Worker.\n        </LayerDialog.Description>\n        <LayerDialog.Body>\n          <div className="flex flex-col gap-5">\n            <Input\n              label="Hostname"\n              onChange={(event) => setHostname(event.target.value)}\n              value={hostname}\n            />\n            <Input\n              label="Display name"\n              onChange={(event) => setName(event.target.value)}\n              value={name}\n            />\n          </div>\n        </LayerDialog.Body>\n        <LayerDialog.Actions>\n          <LayerDialog.Action\n            disabled={!hostname || !name}\n            onClick={() => undefined}\n          >\n            Save hostname\n          </LayerDialog.Action>\n        </LayerDialog.Actions>\n      </LayerDialog.Content>\n    </LayerDialog.Root>', '<LayerDialog.Root>\n      <LayerDialog.Trigger\n        render={(props) => <Button {...props}>Create deployment</Button>}\n      />\n      <LayerDialog.Content>\n        <LayerDialog.Title>Create deployment</LayerDialog.Title>\n        <LayerDialog.Description>\n          The browser owns the form\u2019s native validation and submission state.\n        </LayerDialog.Description>\n        <LayerDialog.Body>\n          <form\n            id={formId}\n            className="flex flex-col gap-5"\n            onSubmit={(event) => event.preventDefault()}\n          >\n            <Input\n              label="Service name"\n              name="serviceName"\n              placeholder="production-api"\n              required\n            />\n            <Input\n              label="Compatibility date"\n              name="compatibilityDate"\n              required\n              type="date"\n            />\n          </form>\n        </LayerDialog.Body>\n        <LayerDialog.Actions dismissLabel="Cancel">\n          <LayerDialog.Action form={formId} type="submit">\n            Create deployment\n          </LayerDialog.Action>\n        </LayerDialog.Actions>\n      </LayerDialog.Content>\n    </LayerDialog.Root>', '<LayerDialog.Root>\n      <LayerDialog.Trigger\n        render={(props) => <Button {...props}>Choose a Worker</Button>}\n      />\n      <LayerDialog.Content>\n        <LayerDialog.Title>Choose a Worker</LayerDialog.Title>\n        <LayerDialog.Description>\n          Select the Worker that handles requests for this route.\n        </LayerDialog.Description>\n        <LayerDialog.Body>\n          <div className="flex flex-col gap-3">\n            <Input\n              aria-label="Search Workers"\n              onChange={(event) => setQuery(event.target.value)}\n              placeholder="Search Workers"\n              type="search"\n              value={query}\n            />\n            {matches.length > 0 ? (\n              <ul className="flex flex-col divide-y divide-kumo-hairline rounded-lg border border-kumo-hairline">\n                {matches.map((worker) => (\n                  <li key={worker} className="px-3 py-2 text-kumo-default">\n                    {worker}\n                  </li>\n                ))}\n              </ul>\n            ) : (\n              <Text variant="secondary">No Workers match \u201C{query}\u201D.</Text>\n            )}\n          </div>\n        </LayerDialog.Body>\n      </LayerDialog.Content>\n    </LayerDialog.Root>', '<LayerDialog.Root>\n      <LayerDialog.Trigger\n        render={(props) => <Button {...props}>Review deployment</Button>}\n      />\n      <LayerDialog.Content>\n        <LayerDialog.Title>Deployment summary</LayerDialog.Title>\n        <LayerDialog.Description>\n          Review the configuration before deploying.\n        </LayerDialog.Description>\n        <LayerDialog.Body>\n          <Text variant="secondary">\n            production-api will deploy to the global network.\n          </Text>\n          <LayerDialog.Separator />\n          <Text variant="secondary">\n            The deployment uses compatibility date 2026-10-26.\n          </Text>\n        </LayerDialog.Body>\n        <LayerDialog.Actions>\n          <LayerDialog.Action>Deploy</LayerDialog.Action>\n        </LayerDialog.Actions>\n      </LayerDialog.Content>\n    </LayerDialog.Root>', '<div className="flex flex-wrap justify-center gap-3">\n      <LayerDialog.Root>\n        <LayerDialog.Trigger\n          render={(props) => <Button {...props}>Edit deployment</Button>}\n        />\n        <LayerDialog.Content>\n          <LayerDialog.Title>Save deployment</LayerDialog.Title>\n          <LayerDialog.Description>\n            Deploy these changes now, or keep them as a draft.\n          </LayerDialog.Description>\n          <LayerDialog.Body>\n            <Text variant="secondary">\n              The alternate save outcome is related to the primary action, so it\n              lives in its split-button menu rather than as an unrelated footer\n              button.\n            </Text>\n          </LayerDialog.Body>\n          <LayerDialog.Actions>\n            <LayerDialog.Action\n              menu={[\n                <DropdownMenu.Item key="draft">\n                  Save as draft\n                </DropdownMenu.Item>,\n              ]}\n              menuLabel="Save options"\n            >\n              Save and deploy\n            </LayerDialog.Action>\n          </LayerDialog.Actions>\n        </LayerDialog.Content>\n      </LayerDialog.Root>\n\n      <LayerDialog.Alert>\n        <LayerDialog.Trigger\n          render={(props) => (\n            <Button {...props} variant="secondary">\n              Delete deployment\n            </Button>\n          )}\n        />\n        <LayerDialog.Content>\n          <LayerDialog.Title>Delete deployment</LayerDialog.Title>\n          <LayerDialog.Description>\n            This permanently removes the deployment and cannot be undone.\n          </LayerDialog.Description>\n          <LayerDialog.Body>\n            <Text variant="secondary">\n              The destructive split button keeps every part of the action,\n              including the menu trigger, visually consistent.\n            </Text>\n          </LayerDialog.Body>\n          <LayerDialog.Actions>\n            <LayerDialog.Action\n              menu={[\n                <DropdownMenu.Item key="delete-with-tokens">\n                  Delete and revoke tokens\n                </DropdownMenu.Item>,\n              ]}\n              menuLabel="Delete options"\n              variant="destructive"\n            >\n              Delete deployment\n            </LayerDialog.Action>\n          </LayerDialog.Actions>\n        </LayerDialog.Content>\n      </LayerDialog.Alert>\n\n      <LayerDialog.Root>\n        <LayerDialog.Trigger\n          render={(props) => (\n            <Button {...props} variant="secondary">\n              Publish locked deployment\n            </Button>\n          )}\n        />\n        <LayerDialog.Content>\n          <LayerDialog.Title>Publish deployment</LayerDialog.Title>\n          <LayerDialog.Description>\n            This deployment is locked while a review is in progress.\n          </LayerDialog.Description>\n          <LayerDialog.Body>\n            <Text variant="secondary">\n              When the action and every menu item are disabled, the menu trigger\n              is disabled too, so the whole split button reads as unavailable.\n            </Text>\n          </LayerDialog.Body>\n          <LayerDialog.Actions>\n            <LayerDialog.Action\n              disabled\n              menu={[\n                <DropdownMenu.Item key="draft" disabled>\n                  Save as draft\n                </DropdownMenu.Item>,\n                <DropdownMenu.Item key="schedule" disabled>\n                  Schedule publish\n                </DropdownMenu.Item>,\n              ]}\n              menuLabel="Publish options"\n            >\n              Publish now\n            </LayerDialog.Action>\n          </LayerDialog.Actions>\n        </LayerDialog.Content>\n      </LayerDialog.Root>\n    </div>', '<LayerDialog.Root>\n      <LayerDialog.Trigger\n        render={(props) => <Button {...props}>Edit profile</Button>}\n      />\n      <LayerDialog.Content>\n        <LayerDialog.Title>Edit profile</LayerDialog.Title>\n        <LayerDialog.Description>\n          Update the profile information shown to your teammates. Changes are\n          not saved until you confirm.\n        </LayerDialog.Description>\n        <LayerDialog.Body>\n          <div className="flex flex-col gap-5">\n            <Input\n              label="Display name"\n              onChange={(event) => setName(event.target.value)}\n              value={name}\n            />\n            <Input\n              label="Email address"\n              onChange={(event) => setEmail(event.target.value)}\n              type="email"\n              value={email}\n            />\n          </div>\n        </LayerDialog.Body>\n        <LayerDialog.Actions dismissLabel="Cancel">\n          <LayerDialog.Action\n            disabled={!email || !name}\n            onClick={() => undefined}\n          >\n            Save changes\n          </LayerDialog.Action>\n        </LayerDialog.Actions>\n      </LayerDialog.Content>\n    </LayerDialog.Root>', '<LayerDialog.Alert>\n      <LayerDialog.Trigger\n        render={(props) => (\n          <Button variant="secondary-destructive" {...props}>\n            Delete Worker\n          </Button>\n        )}\n      />\n      <LayerDialog.Content>\n        <LayerDialog.Title>Delete Worker</LayerDialog.Title>\n        <LayerDialog.Description>\n          Deleting{" "}\n          <strong className="font-medium text-kumo-default">\n            {workerName}\n          </strong>{" "}\n          is permanent.\n        </LayerDialog.Description>\n        <LayerDialog.Body>\n          <div className="flex flex-col gap-5">\n            <Text variant="secondary">\n              This deletes the Worker, deployments, and configuration. If this\n              Worker consumes Queues, those connections are removed first.\n              Queues, D1 databases, and messages stay in your account.\n            </Text>\n            <Input\n              label={\n                <>\n                  Type{" "}\n                  <strong className="font-medium text-kumo-default">\n                    {workerName}\n                  </strong>{" "}\n                  to confirm\n                </>\n              }\n              onChange={(event) => setConfirmation(event.target.value)}\n              placeholder={workerName}\n              value={confirmation}\n            />\n          </div>\n        </LayerDialog.Body>\n        <LayerDialog.Actions>\n          <LayerDialog.Action\n            disabled={confirmation !== workerName}\n            onClick={() => undefined}\n            variant="destructive"\n          >\n            Delete Worker\n          </LayerDialog.Action>\n        </LayerDialog.Actions>\n      </LayerDialog.Content>\n    </LayerDialog.Alert>', '<LayerDialog.Root dismissDisabled={pending}>\n      <LayerDialog.Trigger\n        render={(props) => <Button {...props}>Save a setting</Button>}\n      />\n      <LayerDialog.Content>\n        <LayerDialog.Title>Save a setting</LayerDialog.Title>\n        <LayerDialog.Description>\n          While saving, Close, Escape, backdrop, and mobile swipe dismissals are\n          blocked together.\n        </LayerDialog.Description>\n        <LayerDialog.Body>\n          <Text variant="secondary">\n            Programmatic closes still work, so a successful save can dismiss the\n            dialog through `actionsRef` or a controlled `open` prop.\n          </Text>\n        </LayerDialog.Body>\n        <LayerDialog.Actions>\n          <LayerDialog.Action\n            loading={pending}\n            onClick={() => {\n              setPending(true);\n              window.setTimeout(() => setPending(false), 1500);\n            }}\n          >\n            Save changes\n          </LayerDialog.Action>\n        </LayerDialog.Actions>\n      </LayerDialog.Content>\n    </LayerDialog.Root>', '<LayerDialog.Root\n      open={open}\n      onOpenChange={(nextOpen) => {\n        if (!nextOpen) setCleanupCount((count) => count + 1);\n        setOpen(nextOpen);\n      }}\n    >\n      <LayerDialog.Trigger\n        render={(props) => <Button {...props}>Open draft</Button>}\n      />\n      <LayerDialog.Content>\n        <LayerDialog.Title>Draft settings</LayerDialog.Title>\n        <LayerDialog.Body>\n          <Text variant="secondary">\n            Cleanup has run {cleanupCount} time{cleanupCount === 1 ? "" : "s"}.\n          </Text>\n        </LayerDialog.Body>\n      </LayerDialog.Content>\n    </LayerDialog.Root>', '<LayerDialog.Root>\n      <LayerDialog.Trigger\n        render={(props) => <Button {...props}>Edit deployment</Button>}\n      />\n      <LayerDialog.Content>\n        <LayerDialog.Title>Edit deployment</LayerDialog.Title>\n        <LayerDialog.Description>\n          Review the deployment settings before saving.\n        </LayerDialog.Description>\n        <LayerDialog.Body>\n          <div className="flex flex-col gap-4">\n            <Text variant="secondary">\n              Opening a second dialog from this body should keep the first\n              dialog beneath it and restore focus when it closes.\n            </Text>\n            <LayerDialog.Alert>\n              <LayerDialog.Trigger\n                render={(props) => (\n                  <Button variant="secondary-destructive" {...props}>\n                    Discard changes\n                  </Button>\n                )}\n              />\n              <LayerDialog.Content size="sm">\n                <LayerDialog.Title>Discard unsaved changes?</LayerDialog.Title>\n                <LayerDialog.Description>\n                  Your deployment edits will be permanently lost.\n                </LayerDialog.Description>\n                <LayerDialog.Body>\n                  <Text variant="secondary">\n                    This nested alert is independently portaled and should\n                    dismiss back to the edit dialog.\n                  </Text>\n                </LayerDialog.Body>\n                <LayerDialog.Actions>\n                  <LayerDialog.Action variant="destructive">\n                    Discard changes\n                  </LayerDialog.Action>\n                </LayerDialog.Actions>\n              </LayerDialog.Content>\n            </LayerDialog.Alert>\n          </div>\n        </LayerDialog.Body>\n        <LayerDialog.Actions>\n          <LayerDialog.Action>Save changes</LayerDialog.Action>\n        </LayerDialog.Actions>\n      </LayerDialog.Content>\n    </LayerDialog.Root>', '<LayerDialog.Root>\n      <LayerDialog.Trigger\n        render={(props) => <Button {...props}>Open top-aligned dialog</Button>}\n      />\n      <LayerDialog.Content verticalAlign="top">\n        <LayerDialog.Title>Top-aligned dialog</LayerDialog.Title>\n        <LayerDialog.Body>\n          <Text variant="secondary">Mobile dialogs remain bottom sheets.</Text>\n        </LayerDialog.Body>\n      </LayerDialog.Content>\n    </LayerDialog.Root>', '<>\n      <div className="flex flex-wrap gap-2">\n        <Button onClick={() => openAt("center")}>Centered, tall content</Button>\n        <Button onClick={() => openAt("top")}>Top-aligned, tall content</Button>\n      </div>\n      <LayerDialog.Root open={open} onOpenChange={setOpen}>\n        <LayerDialog.Content verticalAlign={verticalAlign}>\n          <LayerDialog.Title>Audit log</LayerDialog.Title>\n          <LayerDialog.Description>\n            The dialog grows with its content until it reaches the viewport cap,\n            then only the body scrolls.\n          </LayerDialog.Description>\n          <LayerDialog.Body>\n            <ol className="flex flex-col gap-2">\n              {Array.from({ length: 40 }, (_, index) => (\n                <li\n                  key={index}\n                  className="rounded-lg border border-kumo-line px-3 py-2 text-kumo-subtle"\n                >\n                  Entry {index + 1}\n                </li>\n              ))}\n            </ol>\n          </LayerDialog.Body>\n          <LayerDialog.Actions>\n            <LayerDialog.Action>Export log</LayerDialog.Action>\n          </LayerDialog.Actions>\n        </LayerDialog.Content>\n      </LayerDialog.Root>\n    </>', '<>\n      <div className="flex flex-wrap gap-2">\n        <Button onClick={() => openAtSize("sm")}>Small</Button>\n        <Button onClick={() => openAtSize("base")}>Default</Button>\n        <Button onClick={() => openAtSize("lg")}>Large</Button>\n        <Button onClick={() => openAtSize("xl")}>Extra large</Button>\n      </div>\n      <LayerDialog.Root open={open} onOpenChange={setOpen}>\n        <LayerDialog.Content size={size}>\n          <LayerDialog.Title>Review deployment configuration</LayerDialog.Title>\n          <LayerDialog.Description>\n            Confirm the service details and routing configuration before this\n            deployment is created.\n          </LayerDialog.Description>\n          <LayerDialog.Body>\n            <div className="grid gap-5 sm:grid-cols-2">\n              <Input label="Service name" defaultValue="production-api" />\n              <Input label="Environment" defaultValue="Production" />\n              <Input label="Hostname" defaultValue="api.example.com" />\n              <Input label="Compatibility date" defaultValue="2026-09-09" />\n            </div>\n          </LayerDialog.Body>\n          <LayerDialog.Actions>\n            <LayerDialog.Action>Create deployment</LayerDialog.Action>\n          </LayerDialog.Actions>\n        </LayerDialog.Content>\n      </LayerDialog.Root>\n    </>'], colors: ["bg-kumo-base", "bg-kumo-contrast", "bg-kumo-elevated", "bg-kumo-fill", "bg-kumo-hairline", "bg-kumo-recessed", "border-kumo-hairline"], subComponents: { Root: { name: "Root", description: "Root sub-component", props: {} }, Alert: { name: "Alert", description: "Alert sub-component", props: {} }, Trigger: { name: "Trigger", description: "Trigger sub-component", props: {} }, Content: { name: "Content", description: "Content sub-component", props: { children: { type: "ReactNode", required: true }, container: { type: "PortalContainer", optional: true, description: "Container element for the portal. Overrides `KumoPortalProvider` context." }, size: { type: "KumoLayerDialogSize", optional: true, description: "Desktop-only width. Mobile dialogs always remain full-width." }, verticalAlign: { type: "KumoLayerDialogVerticalAlign", optional: true, description: "Desktop-only positioning. Mobile dialogs always remain bottom sheets." }, closeLabel: { type: "string", optional: true, description: "Accessible name of the automatic X button. Overrides the `close` translation from KumoLocaleProvider." }, initialFocus: { type: 'PopupProps["initialFocus"]', optional: true, description: "Element to focus when the dialog opens. Defaults to the popup itself, so a mobile sheet does not open the on-screen keyboard. Pass a ref to focus a field instead. Accepts the same values as Base UI's `Drawer.Popup`." }, finalFocus: { type: 'PopupProps["finalFocus"]', optional: true, description: "Element to focus when the dialog closes. Defaults to the trigger, or the element that had focus before the dialog opened. Accepts the same values as Base UI's `Drawer.Popup`." } } }, Title: { name: "Title", description: "Title sub-component", props: { children: { type: "ReactNode", required: true } } }, Description: { name: "Description", description: "Description sub-component", props: { children: { type: "ReactNode", required: true } } }, Body: { name: "Body", description: "Body sub-component", props: { children: { type: "ReactNode", required: true } } }, Separator: { name: "Separator", description: "Separator sub-component", props: {} }, Action: { name: "Action", description: "Action sub-component", props: {} }, Actions: { name: "Actions", description: "Actions sub-component", props: { children: { type: "ReactNode", required: true, description: 'Exactly one action. Pass `menu` to LayerDialog.Action for related actions such as "Save as draft".' }, dismissLabel: { type: "string", optional: true, description: 'Text of the automatic dismiss button. Say "Cancel" only when the workflow has a real cancel outcome. Translate it for non-English products.' } } } } }, Link: { name: "Link", type: "component", description: "Link component", importPath: "@cloudflare/kumo", category: "Navigation", props: { variant: { type: "enum", optional: true, description: 'Visual style of the link.\n- `"inline"` \u2014 Inline text link that flows with content\n- `"current"` \u2014 Link that inherits color from parent text\n- `"plain"` \u2014 Link without underline decoration', values: ["inline", "current", "plain"], descriptions: { inline: "Inline text link that flows with content", current: "Link that inherits color from parent text", plain: "Link without underline decoration" }, classes: { current: "text-current underline underline-offset-[0.15em] decoration-[0.0625em] link-current transition-colors" }, default: "inline" }, to: { type: "string", optional: true }, children: { type: "ReactNode", optional: true }, className: { type: "string", optional: true }, id: { type: "string", optional: true }, lang: { type: "string", optional: true }, title: { type: "string", optional: true }, download: { type: "unknown", optional: true }, href: { type: "string", optional: true }, hrefLang: { type: "string", optional: true }, media: { type: "string", optional: true }, ping: { type: "string", optional: true }, target: { type: "React.HTMLAttributeAnchorTarget", optional: true }, type: { type: "string", optional: true }, referrerPolicy: { type: "enum", optional: true, values: ["", "no-referrer", "no-referrer-when-downgrade", "origin", "origin-when-cross-origin", "same-origin", "strict-origin", "strict-origin-when-cross-origin", "unsafe-url"] }, render: { type: "ReactNode", optional: true, description: "Allows you to replace the component's HTML element with a different tag, or compose it with another component.\n\nAccepts a `ReactElement` or a function that returns the element to render." } }, examples: ['<div className="grid gap-x-6 gap-y-4 text-base md:grid-cols-3">\n      <Link href="#">Default inline link</Link>\n      <Link href="#" variant="current">\n        Current color link\n      </Link>\n      <Link href="#" variant="plain">\n        Plain inline link\n      </Link>\n    </div>', '<p className="mx-auto max-w-md text-base leading-relaxed text-kumo-default">\n      This is a paragraph with an <Link href="#">inline link</Link> that flows\n      naturally with the surrounding text. Links maintain proper underline\n      offset for readability.\n    </p>', '<Link\n      href="https://cloudflare.com"\n      target="_blank"\n      rel="noopener noreferrer"\n      className="text-base"\n    >\n      Visit Cloudflare <Link.ExternalIcon />\n    </Link>', '<p className="text-base text-kumo-danger">\n      This error message contains a{" "}\n      <Link href="#" variant="current">\n        link\n      </Link>{" "}\n      that inherits the red color from its parent.\n    </p>', '<div className="flex flex-col gap-x-6 gap-y-4 text-base md:flex-row">\n      <Link render={<CustomRouterLink href="/dashboard" />} variant="inline">\n        Dashboard (via render)\n      </Link>\n      <Link\n        render={\n          <CustomRouterLink\n            href="https://developers.cloudflare.com"\n            target="_blank"\n            rel="noopener noreferrer"\n          />\n        }\n        variant="inline"\n      >\n        Cloudflare Docs <Link.ExternalIcon />\n      </Link>\n    </div>'], colors: ["text-kumo-link"], subComponents: { ExternalIcon: { name: "ExternalIcon", description: "ExternalIcon sub-component", props: {} } } }, Loader: { name: "Loader", type: "component", description: "Animated circular spinner for indicating loading states.", importPath: "@cloudflare/kumo", category: "Feedback", props: { className: { type: "string", optional: true, description: "Additional CSS classes merged via `cn()`." }, size: { type: "enum", optional: true, description: 'Size of the spinner. Use a preset name or a custom pixel number.\n- `"sm"` \u2014 16px, for inline use\n- `"base"` \u2014 24px, default size\n- `"lg"` \u2014 32px, for prominent loading states', values: ["sm", "base", "lg"], descriptions: { sm: "Small loader for inline use", base: "Default loader size", lg: "Large loader for prominent loading states" }, default: "base" } }, examples: ["<Loader />", '<div className="flex items-center gap-4">\n      <Loader size="sm" />\n      <Loader size="base" />\n      <Loader size="lg" />\n    </div>', "<Loader size={24} />", '<Loader className="text-kumo-subtle" />'], colors: [] }, MenuBar: { name: "MenuBar", type: "component", description: "MenuBar \u2014 horizontal icon-button toolbar with keyboard arrow-key navigation.", importPath: "@cloudflare/kumo", category: "Navigation", props: { className: { type: "string", optional: true, description: "Additional CSS classes merged via `cn()`." }, isActive: { type: "number | boolean | string", optional: true, description: "The currently active option value \u2014 matched against option index or `id`." }, options: { type: "MenuOptionProps[]", required: true, description: "Array of menu option configurations." }, optionIds: { type: "boolean", optional: true, description: "When true, each option's `id` field is used for matching instead of its array index." } }, examples: [], colors: ["bg-kumo-base", "bg-kumo-recessed", "border-kumo-recessed", "ring-kumo-brand", "ring-kumo-focus", "ring-kumo-line"], styling: { container: { height: 32, borderRadius: 8, padding: 2, gap: 2 }, button: { width: 36, borderRadius: 6, iconSize: 18 } } }, Meter: { name: "Meter", type: "component", description: "Progress bar showing a measured value within a known range (e.g. quota usage).", importPath: "@cloudflare/kumo", category: "Display", props: { customValue: { type: "string", optional: true, description: 'Custom formatted value text (e.g. "750 / 1,000") displayed instead of percentage.' }, label: { type: "string", required: true, description: "Label text displayed above the meter track." }, showValue: { type: "boolean", optional: true, description: "Whether to display the percentage value next to the label." }, trackClassName: { type: "string", optional: true, description: "Additional CSS classes for the track (background bar)." }, indicatorClassName: { type: "string", optional: true, description: "Additional CSS classes for the indicator (filled bar)." }, value: { type: "number", description: "Current value of the meter" }, max: { type: "number", description: "Maximum value of the meter (default: 100)" }, min: { type: "number", description: "Minimum value of the meter (default: 0)" } }, examples: ['<Meter label="Storage used" value={65} />', '<Meter label="API requests" value={75} customValue="750 / 1,000" />', '<Meter label="Progress" value={40} showValue={false} />', '<Meter label="Quota reached" value={100} />', '<Meter label="Memory usage" value={15} />', '<Meter\n      label="Upload progress"\n      value={80}\n      indicatorClassName="from-kumo-success via-kumo-success to-kumo-success"\n    />'], colors: ["bg-kumo-fill", "text-kumo-default", "text-kumo-subtle"] }, Pagination: { name: "Pagination", type: "component", description: "Pagination component", importPath: "@cloudflare/kumo", category: "Navigation", props: { setPage: { type: "(page: number) => void", required: true, description: "Callback when page changes" }, page: { type: "number", optional: true, description: "Current page number (1-indexed)." }, perPage: { type: "number", optional: true, description: "Number of items displayed per page." }, totalCount: { type: "number", optional: true, description: "Total number of items across all pages." }, hasNextPage: { type: "boolean", optional: true, description: "Whether another page exists when the total count is unknown. Ignored when `totalCount` is provided. Unknown totals use sequential controls only." }, className: { type: "string", optional: true, description: "Additional CSS classes for the container" }, labels: { type: "PaginationLabels", optional: true, description: 'Labels for internationalization of aria-labels. All labels have English defaults.\n\nFor visible text like "Showing X of Y", use render props on sub-components:\n- `Pagination.Info` children for the info text\n- `Pagination.PageSize` label prop for the "Per page:" text' }, children: { type: "ReactNode", optional: true, description: "Compound component children for custom layouts. Use Pagination.Info, Pagination.PageSize, Pagination.Controls, and Pagination.Separator." }, controls: { type: "enum", optional: true, values: ["full", "simple"], descriptions: { full: "Full pagination controls with first, previous, page input, next, and last buttons", simple: "Simple pagination controls with only previous and next buttons" }, default: "full" }, text: { type: "object", optional: true } }, examples: ["<Pagination page={page} setPage={setPage} perPage={10} totalCount={100} />", '<Pagination\n      page={page}\n      setPage={setPage}\n      perPage={10}\n      totalCount={100}\n      controls="simple"\n    />', "<Pagination\n      text={() => `Page ${page}`}\n      page={page}\n      setPage={setPage}\n      hasNextPage={hasNextPage}\n    />", '<Pagination\n      page={page}\n      setPage={setPage}\n      perPage={10}\n      totalCount={100}\n      controls="full"\n    />', "<Pagination page={page} setPage={setPage} perPage={10} totalCount={100} />", "<Pagination page={page} setPage={setPage} perPage={10} totalCount={0} />", "<Pagination page={page} setPage={setPage} perPage={25} totalCount={1250} />", "<Pagination\n      text={({ perPage }: { perPage?: number }) =>\n        `Page ${page} - showing ${perPage} per page`\n      }\n      page={page}\n      setPage={setPage}\n      perPage={25}\n      totalCount={100}\n    />", "<Pagination\n      page={page}\n      setPage={setPage}\n      perPage={perPage}\n      totalCount={500}\n    >\n      <Pagination.Info />\n      <Pagination.Separator />\n      <Pagination.PageSize\n        value={perPage}\n        onChange={(size) => {\n          setPerPage(size);\n          setPage(1);\n        }}\n      />\n      <Pagination.Controls />\n    </Pagination>", "<Pagination\n      page={page}\n      setPage={setPage}\n      perPage={perPage}\n      totalCount={200}\n    >\n      <Pagination.Info />\n      <Pagination.Separator />\n      <Pagination.PageSize\n        value={perPage}\n        onChange={(size) => {\n          setPerPage(size);\n          setPage(1);\n        }}\n        options={[10, 20, 50]}\n      />\n      <Pagination.Controls />\n    </Pagination>", "<Pagination page={page} setPage={setPage} perPage={25} totalCount={100}>\n      <Pagination.Info>\n        {({ page, totalCount }) =>\n          `Page ${page} of ${Math.ceil((totalCount ?? 1) / 25)}`\n        }\n      </Pagination.Info>\n      <Pagination.Controls />\n    </Pagination>", '<Pagination\n      page={page}\n      setPage={setPage}\n      perPage={perPage}\n      totalCount={500}\n    >\n      <Pagination.Info />\n      <Pagination.Separator />\n      <Pagination.PageSize\n        value={perPage}\n        onChange={(size) => {\n          setPerPage(size);\n          setPage(1);\n        }}\n      />\n      <Pagination.Controls pageSelector="dropdown" />\n    </Pagination>', '<Pagination\n      page={page}\n      setPage={setPage}\n      perPage={perPage}\n      totalCount={500}\n    >\n      <Pagination.Info />\n      <div className="flex items-center gap-2">\n        <Pagination.Controls />\n        <Pagination.Separator />\n        <Pagination.PageSize\n          value={perPage}\n          onChange={(size) => {\n            setPerPage(size);\n            setPage(1);\n          }}\n        />\n      </div>\n    </Pagination>', '<Pagination\n      page={page}\n      setPage={setPage}\n      perPage={10}\n      totalCount={100}\n      labels={{\n        firstPage: "Premi\xE8re page",\n        previousPage: "Page pr\xE9c\xE9dente",\n        nextPage: "Page suivante",\n        lastPage: "Derni\xE8re page",\n        pageNumber: "Num\xE9ro de page",\n        pageSize: "Taille de page",\n      }}\n    >\n      <Pagination.Info>\n        {({ pageShowingRange, totalCount }) => (\n          <>\n            Affichage de{" "}\n            <span className="tabular-nums">{pageShowingRange}</span> sur{" "}\n            <span className="tabular-nums">{totalCount}</span>\n          </>\n        )}\n      </Pagination.Info>\n      <Pagination.Controls />\n    </Pagination>'], colors: ["border-kumo-hairline", "ring-kumo-hairline", "text-kumo-subtle"], subComponents: { Info: { name: "Info", description: "Info sub-component", props: { children: { type: "(props: {\n    page: number;\n    perPage?: number;\n    totalCount?: number;\n    pageShowingRange: string;\n  }) => ReactNode", optional: true, description: "Custom render function for the info text" }, className: { type: "string", optional: true, description: "Additional CSS classes" } } }, PageSize: { name: "PageSize", description: "PageSize sub-component", props: { value: { type: "number", required: true, description: "Current page size value" }, options: { type: "number[]", optional: true, description: "Available page size options" }, label: { type: "ReactNode", optional: true, description: "Label text shown before the selector." }, className: { type: "string", optional: true, description: "Additional CSS classes" } } }, Controls: { name: "Controls", description: "Controls sub-component", props: { pageSelector: { type: '"input" | "dropdown"', optional: true, description: 'How the page number selector is rendered in "full" controls mode. - `"input"` (default): A text input where users type a page number. - `"dropdown"`: A dropdown select with all page numbers as options. **Note:** `"dropdown"` renders an option for every page, so it is best suited for small page counts. For large datasets (hundreds of pages or more) prefer `"input"` to avoid rendering performance overhead.' }, className: { type: "string", optional: true, description: "Additional CSS classes" } } }, Separator: { name: "Separator", description: "Separator sub-component", props: { className: { type: "string", optional: true, description: "Additional CSS classes" } } } }, styling: { layout: { height: 36, buttonSize: 36, inputWidth: 50, iconSize: 16, gap: 8, borderRadius: 6 } } }, Popover: { name: "Popover", type: "component", description: "Popover component for displaying accessible popup content anchored to a trigger.", importPath: "@cloudflare/kumo", category: "Overlay", props: { side: { type: "enum", optional: true, description: 'Which side of the trigger the popover appears on.\n- `"top"` \u2014 Above the trigger\n- `"bottom"` \u2014 Below the trigger\n- `"left"` \u2014 Left of the trigger\n- `"right"` \u2014 Right of the trigger', values: ["top", "bottom", "left", "right"], descriptions: { top: "Popover appears above the trigger", bottom: "Popover appears below the trigger", left: "Popover appears to the left of the trigger", right: "Popover appears to the right of the trigger" }, default: "bottom" } }, examples: ['<Popover.Root>\n      <Popover.Trigger\n        render={\n          <Button shape="square" icon={BellIcon} aria-label="Notifications" />\n        }\n      />\n      <Popover.Portal>\n        <Popover.Positioner>\n          <Popover.Popup>\n            <Popover.Arrow />\n            <Popover.Title>Notifications</Popover.Title>\n            <Popover.Description>\n              You are all caught up. Good job!\n            </Popover.Description>\n          </Popover.Popup>\n        </Popover.Positioner>\n      </Popover.Portal>\n    </Popover.Root>', "<Popover.Root>\n      <Popover.Trigger render={<Button />}>Open Popover</Popover.Trigger>\n      <Popover.Portal>\n        <Popover.Positioner>\n          <Popover.Popup>\n            <Popover.Arrow />\n            <Popover.Title>Popover Title</Popover.Title>\n            <Popover.Description>\n              This is a basic popover with a title and description.\n            </Popover.Description>\n          </Popover.Popup>\n        </Popover.Positioner>\n      </Popover.Portal>\n    </Popover.Root>", '<Popover>\n      <Popover.Trigger render={<Button variant="secondary" />}>\n        Open legacy Content\n      </Popover.Trigger>\n      <Popover.Content className="w-72">\n        <Popover.Title>Compatibility mode</Popover.Title>\n        <Popover.Description>\n          This legacy wrapper fades in without scaling or transforming.\n        </Popover.Description>\n      </Popover.Content>\n    </Popover>', '<Popover.Root>\n      <Popover.Trigger render={<Button variant="secondary" />}>\n        Open scrollable Popover\n      </Popover.Trigger>\n      <Popover.Portal>\n        <Popover.Positioner>\n          <Popover.Popup className="w-72">\n            <Popover.Arrow />\n            <Popover.Title>Recent notifications</Popover.Title>\n            <Popover.Description>\n              The list scrolls while the heading and arrow stay in place.\n            </Popover.Description>\n            <div\n              aria-label="Recent notifications"\n              className="mt-3 max-h-40 overflow-y-auto rounded-md border border-kumo-hairline outline-none focus-visible:ring-2 focus-visible:ring-kumo-brand"\n              tabIndex={0}\n            >\n              {Array.from({ length: 10 }, (_, index) => (\n                <div\n                  key={index}\n                  className="border-b border-kumo-hairline px-3 py-2 last:border-b-0"\n                >\n                  Notification {index + 1}\n                </div>\n              ))}\n            </div>\n          </Popover.Popup>\n        </Popover.Positioner>\n      </Popover.Portal>\n    </Popover.Root>', '<Popover.Root>\n      <Popover.Trigger render={<Button />}>Open tall Popover</Popover.Trigger>\n      <Popover.Portal>\n        <Popover.Positioner>\n          <Popover.Popup className="h-80 max-h-[var(--available-height)] w-72">\n            <Popover.Arrow />\n            <Popover.Title>Available-height popup</Popover.Title>\n            <Popover.Description>\n              The popup is 320px tall unless the viewport provides less space.\n            </Popover.Description>\n            <div\n              aria-label="Popover rows"\n              className="mt-3 min-h-0 flex-1 overflow-y-auto rounded-md border border-kumo-hairline outline-none focus-visible:ring-2 focus-visible:ring-kumo-brand"\n              tabIndex={0}\n            >\n              {Array.from({ length: 12 }, (_, index) => (\n                <div\n                  key={index}\n                  className="border-b border-kumo-hairline px-3 py-2 last:border-b-0"\n                >\n                  Row {index + 1}\n                </div>\n              ))}\n            </div>\n          </Popover.Popup>\n        </Popover.Positioner>\n      </Popover.Portal>\n    </Popover.Root>', '<Popover.Root>\n      <Popover.Trigger render={<Button />}>Open Settings</Popover.Trigger>\n      <Popover.Portal>\n        <Popover.Positioner>\n          <Popover.Popup>\n            <Popover.Arrow />\n            <Popover.Title>Settings</Popover.Title>\n            <Popover.Description>\n              Configure your preferences below.\n            </Popover.Description>\n            <div className="mt-3">\n              <Popover.Close render={<Button variant="secondary" size="sm" />}>\n                Close\n              </Popover.Close>\n            </div>\n          </Popover.Popup>\n        </Popover.Positioner>\n      </Popover.Portal>\n    </Popover.Root>', '<div className="flex flex-wrap gap-4">\n      <Popover.Root>\n        <Popover.Trigger render={<Button variant="secondary" />}>\n          Bottom\n        </Popover.Trigger>\n        <Popover.Portal>\n          <Popover.Positioner side="bottom">\n            <Popover.Popup>\n              <Popover.Arrow />\n              <Popover.Title>Bottom</Popover.Title>\n              <Popover.Description>\n                Popover on bottom (default).\n              </Popover.Description>\n            </Popover.Popup>\n          </Popover.Positioner>\n        </Popover.Portal>\n      </Popover.Root>\n\n      <Popover.Root>\n        <Popover.Trigger render={<Button variant="secondary" />}>\n          Top\n        </Popover.Trigger>\n        <Popover.Portal>\n          <Popover.Positioner side="top">\n            <Popover.Popup>\n              <Popover.Arrow />\n              <Popover.Title>Top</Popover.Title>\n              <Popover.Description>Popover on top.</Popover.Description>\n            </Popover.Popup>\n          </Popover.Positioner>\n        </Popover.Portal>\n      </Popover.Root>\n\n      <Popover.Root>\n        <Popover.Trigger render={<Button variant="secondary" />}>\n          Left\n        </Popover.Trigger>\n        <Popover.Portal>\n          <Popover.Positioner side="left">\n            <Popover.Popup>\n              <Popover.Arrow />\n              <Popover.Title>Left</Popover.Title>\n              <Popover.Description>Popover on left.</Popover.Description>\n            </Popover.Popup>\n          </Popover.Positioner>\n        </Popover.Portal>\n      </Popover.Root>\n\n      <Popover.Root>\n        <Popover.Trigger render={<Button variant="secondary" />}>\n          Right\n        </Popover.Trigger>\n        <Popover.Portal>\n          <Popover.Positioner side="right">\n            <Popover.Popup>\n              <Popover.Arrow />\n              <Popover.Title>Right</Popover.Title>\n              <Popover.Description>Popover on right.</Popover.Description>\n            </Popover.Popup>\n          </Popover.Positioner>\n        </Popover.Portal>\n      </Popover.Root>\n    </div>', '<Popover.Root>\n      <Popover.Trigger render={<Button />}>User Profile</Popover.Trigger>\n      <Popover.Portal>\n        <Popover.Positioner>\n          <Popover.Popup className="w-64">\n            <Popover.Arrow />\n            <div className="flex items-center gap-3">\n              <div className="size-10 rounded-full bg-kumo-recessed" />\n              <div>\n                <Popover.Title>Jane Doe</Popover.Title>\n                <p className="text-sm text-kumo-subtle">jane@example.com</p>\n              </div>\n            </div>\n            <div className="mt-3 flex gap-2 border-t border-kumo-hairline pt-3">\n              <Button variant="secondary" size="sm" className="flex-1">\n                Profile\n              </Button>\n              <Popover.Close\n                render={<Button variant="ghost" size="sm" className="flex-1" />}\n              >\n                Sign Out\n              </Popover.Close>\n            </div>\n          </Popover.Popup>\n        </Popover.Positioner>\n      </Popover.Portal>\n    </Popover.Root>', '<Popover.Root>\n      <Popover.Trigger\n        openOnHover\n        delay={200}\n        render={<Button variant="secondary" />}\n      >\n        Hover Me\n      </Popover.Trigger>\n      <Popover.Portal>\n        <Popover.Positioner>\n          <Popover.Popup>\n            <Popover.Arrow />\n            <Popover.Title>Hover Triggered</Popover.Title>\n            <Popover.Description>\n              This popover opens on hover with a 200ms delay. It can still\n              contain interactive content like buttons and links.\n            </Popover.Description>\n            <div className="mt-3">\n              <Popover.Close render={<Button variant="secondary" size="sm" />}>\n                Got it\n              </Popover.Close>\n            </div>\n          </Popover.Popup>\n        </Popover.Positioner>\n      </Popover.Portal>\n    </Popover.Root>', '<div className="w-full">\n      <div className="overflow-hidden rounded-lg border border-kumo-hairline">\n        <table className="w-full text-sm">\n          <thead className="bg-kumo-elevated">\n            <tr>\n              <th className="px-4 py-2 text-left font-medium">Name</th>\n              <th className="px-4 py-2 text-left font-medium">Status</th>\n              <th className="w-12 px-4 py-2"></th>\n            </tr>\n          </thead>\n          <tbody className="divide-y divide-kumo-hairline">\n            {rows.map((row) => (\n              <tr\n                key={row.id}\n                ref={(el) => {\n                  if (el) rowRefs.current.set(row.id, el);\n                }}\n                className={\n                  selectedRow === row.id ? "bg-kumo-recessed" : "bg-kumo-base"\n                }\n              >\n                <td className="px-4 py-2 font-mono">{row.name}</td>\n                <td className="px-4 py-2 text-kumo-subtle">{row.status}</td>\n                <td className="px-4 py-2">\n                  <Button\n                    size="xs"\n                    variant="ghost"\n                    shape="square"\n                    icon={DotsThree}\n                    aria-label={`Actions for ${row.name}`}\n                    onClick={() => handleEdit(row.id)}\n                  />\n                </td>\n              </tr>\n            ))}\n          </tbody>\n        </table>\n      </div>\n      <Popover.Root\n        open={!!selectedRow}\n        onOpenChange={(open) => !open && setSelectedRow(null)}\n      >\n        <Popover.Portal>\n          <Popover.Positioner\n            side="left"\n            anchor={\n              anchorRect\n                ? { getBoundingClientRect: () => anchorRect }\n                : undefined\n            }\n          >\n            <Popover.Popup>\n              <Popover.Arrow />\n              <Popover.Title>\n                Edit {rows.find((r) => r.id === selectedRow)?.name}\n              </Popover.Title>\n              <Popover.Description>\n                The popover anchors to the selected row, not the icon button.\n              </Popover.Description>\n              <div className="mt-3">\n                <Popover.Close\n                  render={<Button size="sm" variant="secondary" />}\n                >\n                  Close\n                </Popover.Close>\n              </div>\n            </Popover.Popup>\n          </Popover.Positioner>\n        </Popover.Portal>\n      </Popover.Root>\n    </div>'], colors: ["bg-kumo-base", "fill-kumo-arrow-edge", "fill-kumo-arrow-stroke", "fill-kumo-base", "outline-kumo-line", "text-kumo-default", "text-kumo-subtle"], subComponents: { Root: { name: "Root", description: "Root sub-component", props: {} }, Trigger: { name: "Trigger", description: "Trigger sub-component", props: {} }, Portal: { name: "Portal", description: "Portal sub-component", props: {} }, Backdrop: { name: "Backdrop", description: "Backdrop sub-component", props: {} }, Positioner: { name: "Positioner", description: "Positioner sub-component", props: {} }, Popup: { name: "Popup", description: "Popup sub-component", props: {} }, Arrow: { name: "Arrow", description: "Arrow sub-component", props: {} }, Viewport: { name: "Viewport", description: "Viewport sub-component", props: {} }, Content: { name: "Content", description: "Content sub-component", props: {} }, Title: { name: "Title", description: "Title sub-component", props: {} }, Description: { name: "Description", description: "Description sub-component", props: {} }, Close: { name: "Close", description: "Close sub-component", props: {} } } }, Radio: { name: "Radio", type: "component", description: "Radio \u2014 radio button group for single-select choices.", importPath: "@cloudflare/kumo", category: "Input", props: { variant: { type: "enum", values: ["default", "error"], default: "default", descriptions: { default: "Default radio appearance", error: "Error state for validation failures" }, classes: { default: "ring-kumo-hairline", error: "ring-kumo-danger" } }, appearance: { type: "KumoRadioAppearance", optional: true, description: 'Visual appearance applied to all Radio.Item children. - `"default"` \u2014 Standard inline radio items - `"card"` \u2014 Choice card with border, padding, and highlighted selection state - `"segmented"` \u2014 Compact single-line group for short options Individual items can override default and card appearances. Segmented is group-only and cannot be overridden by individual items.' }, legend: { type: "string", optional: true, description: "Legend text for the group (required for accessibility). For more control over legend styling, omit this prop and use `<Radio.Legend>` as a child instead." }, children: { type: "ReactNode", required: true, description: "Child Radio.Item components (and optionally a Radio.Legend)" }, orientation: { type: '"vertical" | "horizontal"', optional: true, description: "Layout direction of the radio items" }, error: { type: "string", optional: true, description: "Error message for the group" }, description: { type: "ReactNode", optional: true, description: "Helper text for the group" }, value: { type: "T", optional: true, description: "The controlled value of the selected radio item." }, disabled: { type: "boolean", optional: true, description: "Whether all radios in the group are disabled" }, controlPosition: { type: "RadioControlPosition", optional: true, description: 'Position of radio control relative to label: "start" puts radio before label, "end" puts label before radio. Defaults to "start" for default appearance and "end" for card appearance.' }, name: { type: "string", optional: true, description: "Form submission name for the radio group" }, required: { type: "boolean", optional: true, description: "Whether the user must choose a value before submitting the form." }, readOnly: { type: "boolean", optional: true, description: "Whether the user can see but not change the selected value." }, inputRef: { type: 'BaseRadioGroupNamespace.Props["inputRef"]', optional: true, description: "Ref to the hidden input that holds the selected value." }, className: { type: "string", optional: true, description: "Additional CSS classes" }, defaultValue: { type: "T", description: "The uncontrolled initial value of the selected radio item." }, onValueChange: { type: "(value: T, eventDetails: RadioGroupChangeEventDetails) => void", description: "Callback fired when the selected value changes. The second argument carries native event details about the interaction." } }, examples: ['<Radio.Group\n      legend="Notification preference"\n      value={value}\n      onValueChange={setValue}\n    >\n      <Radio.Item label="Email" value="email" />\n      <Radio.Item label="SMS" value="sms" />\n      <Radio.Item label="Push notification" value="push" />\n    </Radio.Group>', '<Radio.Group legend="Account type" value={value} onValueChange={setValue}>\n      <Radio.Item label="Personal" value="personal" />\n      <Radio.Item label="Business" value="business" />\n      <Radio.Item label="Enterprise" value="enterprise" />\n    </Radio.Group>', '<Radio.Group\n      legend="Size"\n      orientation="horizontal"\n      value={value}\n      onValueChange={setValue}\n    >\n      <Radio.Item label="Small" value="sm" />\n      <Radio.Item label="Medium" value="md" />\n      <Radio.Item label="Large" value="lg" />\n    </Radio.Group>', '<Radio.Group\n      appearance="segmented"\n      legend="Duration preset"\n      value={duration}\n      onValueChange={setDuration}\n    >\n      <Radio.Item label="1h" value="1" />\n      <Radio.Item label="12h" value="12" />\n      <Radio.Item label="24h" value="24" />\n    </Radio.Group>', '<div className="flex flex-wrap gap-8">\n      <Radio.Group\n        legend="Default appearance"\n        orientation="horizontal"\n        defaultValue="1"\n      >\n        <Radio.Item label="1h" value="1" />\n        <Radio.Item label="12h" value="12" />\n        <Radio.Item label="24h" value="24" />\n      </Radio.Group>\n      <Radio.Group\n        appearance="segmented"\n        legend="Segmented appearance"\n        defaultValue="1"\n      >\n        <Radio.Item label="1h" value="1" />\n        <Radio.Item label="12h" value="12" />\n        <Radio.Item label="24h" value="24" />\n      </Radio.Group>\n    </div>', '<div className="flex flex-wrap gap-8">\n      <Radio.Group\n        appearance="segmented"\n        legend="Disabled group"\n        defaultValue="12"\n        disabled\n      >\n        <Radio.Item label="1h" value="1" />\n        <Radio.Item label="12h" value="12" />\n        <Radio.Item label="24h" value="24" />\n      </Radio.Group>\n      <Radio.Group\n        appearance="segmented"\n        legend="Disabled item"\n        defaultValue="1"\n      >\n        <Radio.Item label="1h" value="1" />\n        <Radio.Item label="12h" value="12" disabled />\n        <Radio.Item label="24h" value="24" />\n      </Radio.Group>\n    </div>', '<Radio.Group appearance="segmented" defaultValue="automatic">\n      <Radio.Legend className="text-sm font-normal text-kumo-subtle">\n        Configuration mode\n      </Radio.Legend>\n      <Radio.Item label="Automatic" value="automatic" />\n      <Radio.Item label="Manual" value="manual" />\n    </Radio.Group>', '<div className="w-48 max-w-full">\n      <Radio.Group\n        appearance="segmented"\n        legend="Processing preference"\n        defaultValue="automatic"\n      >\n        <Radio.Item label="Automatic processing" value="automatic" />\n        <Radio.Item label="Manual configuration" value="manual" />\n      </Radio.Group>\n    </div>', `<Radio.Group
      legend="Shipping method"
      description="Choose how you'd like to receive your order"
      value={value}
      onValueChange={setValue}
    >
      <Radio.Item label="Standard (5-7 days)" value="standard" />
      <Radio.Item label="Express (2-3 days)" value="express" />
      <Radio.Item label="Overnight" value="overnight" />
    </Radio.Group>`, '<div className="grid grid-cols-2 gap-6">\n      <Radio.Group\n        legend="Payment method"\n        error="Please select a payment method to continue"\n      >\n        <Radio.Item label="Credit Card" value="card" variant="error" />\n        <Radio.Item label="PayPal" value="paypal" variant="error" />\n      </Radio.Group>\n      <Radio.Group\n        legend="Payment method"\n        appearance="card"\n        error="Please select a payment method to continue"\n      >\n        <Radio.Item\n          label="Credit Card"\n          description="Pay with Visa, Mastercard, American Express, or Elo."\n          value="card"\n          variant="error"\n        />\n        <Radio.Item\n          label="PayPal"\n          description="Pay with your PayPal account."\n          value="paypal"\n          variant="error"\n        />\n      </Radio.Group>\n    </div>', '<div className="grid grid-cols-2 gap-6">\n      <Radio.Group legend="Disabled group" disabled defaultValue="a">\n        <Radio.Item label="Option A" value="a" />\n        <Radio.Item label="Option B" value="b" />\n      </Radio.Group>\n      <Radio.Group legend="Individual disabled" defaultValue="available">\n        <Radio.Item label="Available" value="available" />\n        <Radio.Item label="Unavailable" value="unavailable" disabled />\n      </Radio.Group>\n      <Radio.Group\n        legend="Disabled card group"\n        appearance="card"\n        disabled\n        defaultValue="a"\n      >\n        <Radio.Item\n          label="Option A"\n          description="This option is disabled."\n          value="a"\n        />\n        <Radio.Item\n          label="Option B"\n          description="This option is disabled."\n          value="b"\n        />\n      </Radio.Group>\n      <Radio.Group\n        legend="Individual disabled card"\n        appearance="card"\n        defaultValue="available"\n      >\n        <Radio.Item\n          label="Available"\n          description="This option can be selected."\n          value="available"\n        />\n        <Radio.Item\n          label="Unavailable"\n          description="This option is not available."\n          value="unavailable"\n          disabled\n        />\n      </Radio.Group>\n    </div>', '<Radio.Group legend="Preferences" controlPosition="end" defaultValue="a">\n      <Radio.Item label="Label before radio" value="a" />\n      <Radio.Item label="Another option" value="b" />\n    </Radio.Group>', `<Radio.Group
      legend="Choose a plan"
      appearance="card"
      value={value}
      onValueChange={setValue}
    >
      <Radio.Item
        label="Free"
        description="For personal or hobby projects that aren't business-critical."
        value="free"
      />
      <Radio.Item
        label="Pro"
        description="For professional websites that aren't business-critical."
        value="pro"
      />
      <Radio.Item
        label="Business"
        description="For small businesses operating online."
        value="business"
      />
      <Radio.Item
        label="Contract"
        description="For mission-critical applications that are core to your business."
        value="contract"
      />
    </Radio.Group>`, '<Radio.Group defaultValue="all" value={value} onValueChange={setValue}>\n      <Radio.Legend className="sr-only">Paths</Radio.Legend>\n      <Radio.Item label="Allow all paths" value="all" />\n      <Radio.Item label="Restrict to specific paths" value="specific" />\n    </Radio.Group>', '<Radio.Group value={value} onValueChange={setValue}>\n      <Radio.Legend className="text-sm font-normal text-kumo-subtle">\n        Notification preference\n      </Radio.Legend>\n      <Radio.Item label="Email" value="email" />\n      <Radio.Item label="SMS" value="sms" />\n      <Radio.Item label="Push notification" value="push" />\n    </Radio.Group>', `<Radio.Group
      legend="Choose a plan"
      appearance="card"
      controlPosition="start"
      value={value}
      onValueChange={setValue}
    >
      <Radio.Item
        label="Free"
        description="For personal or hobby projects that aren't business-critical."
        value="free"
      />
      <Radio.Item
        label="Pro"
        description="For professional websites that aren't business-critical."
        value="pro"
      />
    </Radio.Group>`, '<div className="grid grid-cols-2 gap-6">\n      <Radio.Group<number>\n        legend="Items per page"\n        value={pageSize}\n        onValueChange={setPageSize}\n      >\n        <Radio.Item<number> label="10" value={10} />\n        <Radio.Item<number> label="25" value={25} />\n        <Radio.Item<number> label="50" value={50} />\n      </Radio.Group>\n      <Radio.Group<ThemeType>\n        legend="Theme"\n        value={theme}\n        onValueChange={setTheme}\n      >\n        <Radio.Item<ThemeType> label="Light" value={ThemeType.light} />\n        <Radio.Item<ThemeType> label="Dark" value={ThemeType.dark} />\n        <Radio.Item<ThemeType> label="System" value={ThemeType.system} />\n      </Radio.Group>\n    </div>', '<Radio.Group\n      legend="Choose a plan"\n      appearance="card"\n      value={value}\n      onValueChange={setValue}\n    >\n      <Radio.Item\n        label={\n          <span className="flex items-center gap-2">\n            Free\n            <Badge variant="neutral">$0</Badge>\n          </span>\n        }\n        description="For personal or hobby projects."\n        value="free"\n      />\n      <Radio.Item\n        label={\n          <span className="flex items-center gap-2">\n            Pro\n            <Badge variant="primary">Popular</Badge>\n          </span>\n        }\n        description="For professional websites."\n        value="pro"\n      />\n    </Radio.Group>', `<Radio.Group
      legend="Choose a plan"
      appearance="card"
      orientation="horizontal"
      value={value}
      onValueChange={setValue}
    >
      <Radio.Item
        label="Free"
        description="For personal or hobby projects that aren't business-critical."
        value="free"
      />
      <Radio.Item
        label="Pro"
        description="For professional websites that aren't business-critical."
        value="pro"
      />
      <Radio.Item
        label="Business"
        description="For small businesses operating online."
        value="business"
      />
      <Radio.Item
        label="Contract"
        description="For mission-critical applications that are core to your business."
        value="contract"
      />
    </Radio.Group>`], colors: ["bg-kumo-base", "bg-kumo-contrast", "bg-kumo-control", "bg-kumo-elevated", "bg-kumo-tint", "border-kumo-danger", "border-kumo-hairline", "border-kumo-interact", "border-kumo-line", "outline-kumo-brand", "ring-kumo-brand", "ring-kumo-danger", "ring-kumo-focus", "ring-kumo-hairline", "ring-kumo-line", "text-kumo-danger", "text-kumo-default", "text-kumo-inverse", "text-kumo-subtle"], subComponents: { Item: { name: "Item", description: "Item sub-component", props: {} }, Group: { name: "Group", description: "Group sub-component", props: { legend: { type: "string", optional: true, description: "Legend text for the group (required for accessibility). For more control over legend styling, omit this prop and use `<Radio.Legend>` as a child instead." }, children: { type: "ReactNode", required: true, description: "Child Radio.Item components (and optionally a Radio.Legend)" }, orientation: { type: '"vertical" | "horizontal"', optional: true, description: "Layout direction of the radio items" }, appearance: { type: "KumoRadioAppearance", optional: true, description: 'Visual appearance applied to all Radio.Item children. - `"default"` \u2014 Standard inline radio items - `"card"` \u2014 Choice card with border, padding, and highlighted selection state - `"segmented"` \u2014 Compact single-line group for short options Individual items can override default and card appearances. Segmented is group-only and cannot be overridden by individual items.' }, error: { type: "string", optional: true, description: "Error message for the group" }, description: { type: "ReactNode", optional: true, description: "Helper text for the group" }, value: { type: "T", optional: true, description: "The controlled value of the selected radio item." }, disabled: { type: "boolean", optional: true, description: "Whether all radios in the group are disabled" }, controlPosition: { type: "RadioControlPosition", optional: true, description: 'Position of radio control relative to label: "start" puts radio before label, "end" puts label before radio. Defaults to "start" for default appearance and "end" for card appearance.' }, name: { type: "string", optional: true, description: "Form submission name for the radio group" }, required: { type: "boolean", optional: true, description: "Whether the user must choose a value before submitting the form." }, readOnly: { type: "boolean", optional: true, description: "Whether the user can see but not change the selected value." }, inputRef: { type: 'BaseRadioGroupNamespace.Props["inputRef"]', optional: true, description: "Ref to the hidden input that holds the selected value." }, className: { type: "string", optional: true, description: "Additional CSS classes" }, defaultValue: { type: "T", description: "The uncontrolled initial value of the selected radio item." }, onValueChange: { type: "(value: T, eventDetails: RadioGroupChangeEventDetails) => void", description: "Callback fired when the selected value changes. The second argument carries native event details about the interaction." } } }, Legend: { name: "Legend", description: "Legend sub-component", props: { children: { type: "ReactNode", required: true, description: "Legend content" }, className: { type: "string", optional: true, description: 'Additional CSS classes (e.g. "sr-only" to visually hide the legend)' } } } } }, SankeyChart: { name: "SankeyChart", type: "component", description: "SankeyChart component", importPath: "@cloudflare/kumo", category: "Data Visualization", props: { echarts: { type: "typeof echarts", required: true, description: "The ECharts core instance imported by the consumer. Passed in rather than imported directly so the consumer controls which ECharts modules are bundled (tree-shaking)." }, nodes: { type: "SankeyNodeData[]", required: true, description: "Array of nodes in the Sankey diagram" }, links: { type: "SankeyLinkData[]", required: true, description: "Array of links connecting nodes by index" }, height: { type: "number", optional: true, description: "Height of the chart in pixels" }, showNodeValues: { type: "boolean", optional: true, description: "Show node values above labels (default: true if any node has a value)" }, nodeLabelLayout: { type: '"stacked" | "inline"', optional: true, description: `Layout for node labels when showNodeValues is true. - 'stacked': value on top, name below (default) - 'inline': "value name" on a single line (better for small nodes)` }, formatValue: { type: "(value: number) => string", optional: true, description: "Format function for node values (default: toLocaleString)" }, tooltipFormatter: { type: "(params: SankeyTooltipParams) => string", optional: true, description: "Custom tooltip formatter. Return HTML string or empty string to hide tooltip." }, nodeWidth: { type: "number", optional: true }, nodePadding: { type: "number", optional: true }, showTooltip: { type: "boolean", optional: true }, defaultNodeColor: { type: "string", optional: true }, left: { type: "number | string", optional: true, description: "Left padding of the Sankey layout within the chart container. Accepts a number (px) or percentage string. ECharts default: '5%'." }, right: { type: "number | string", optional: true, description: "Right padding of the Sankey layout within the chart container. Accepts a number (px) or percentage string. ECharts default: '5%'." }, linkColor: { type: '"gradient" | "gray"', optional: true, description: "Link fill style: 'gradient' blends source to target colors, 'gray' uses flat gray" }, linkOpacity: { type: "number", optional: true }, className: { type: "string", optional: true }, isDarkMode: { type: "boolean", optional: true } }, examples: ["<SankeyChart\n      echarts={echarts}\n      nodes={basicNodes}\n      links={basicLinks}\n      height={350}\n      isDarkMode={isDarkMode}\n    />", "<SankeyChart\n      echarts={echarts}\n      nodes={previewNodes}\n      links={previewLinks}\n      height={200}\n      showTooltip={false}\n      isDarkMode={isDarkMode}\n    />", "<SankeyChart\n      echarts={echarts}\n      nodes={multiLevelNodes}\n      links={multiLevelLinks}\n      height={350}\n      nodeWidth={20}\n      nodePadding={15}\n      isDarkMode={isDarkMode}\n    />", "<SankeyChart\n      echarts={echarts}\n      nodes={nodes}\n      links={links}\n      height={250}\n      linkOpacity={0.6}\n      isDarkMode={isDarkMode}\n    />", "<SankeyChart\n      echarts={echarts}\n      nodes={nodes}\n      links={links}\n      height={300}\n      isDarkMode={isDarkMode}\n    />", "<SankeyChart\n      echarts={echarts}\n      nodes={nodes}\n      links={links}\n      height={300}\n      tooltipFormatter={customTooltip}\n      isDarkMode={isDarkMode}\n    />", "<SankeyChart\n      echarts={echarts}\n      nodes={basicNodes}\n      links={basicLinks}\n      height={350}\n      left={0}\n      right={0}\n      isDarkMode={isDarkMode}\n    />", "<SankeyChart\n      echarts={echarts}\n      nodes={basicNodes}\n      links={basicLinks}\n      height={350}\n      onNodeClick={handleNodeClick}\n      onLinkClick={handleLinkClick}\n      isDarkMode={isDarkMode}\n    />", '<div className="flex w-full flex-col gap-2">\n      <div className="flex items-center gap-2 text-sm text-kumo-subtle">\n        <span>\n          {hasSelection\n            ? `Showing: ${[selectedSource, selectedTarget].filter(Boolean).join(" \u2192 ")}`\n            : "Click a node to filter"}\n        </span>\n        {hasSelection && (\n          <button\n            onClick={resetFilters}\n            className="text-kumo-brand hover:underline"\n          >\n            Reset\n          </button>\n        )}\n      </div>\n      <SankeyChart\n        echarts={echarts}\n        nodes={filteredNodes}\n        links={filteredLinks}\n        height={300}\n        onNodeClick={handleNodeClick}\n        isDarkMode={isDarkMode}\n      />\n    </div>', '<SankeyChart\n      echarts={echarts}\n      nodes={nodes}\n      links={links}\n      height={300}\n      nodeLabelLayout="inline"\n      isDarkMode={isDarkMode}\n    />'], colors: [] }, Select: { name: "Select", type: "component", description: "Select component", importPath: "@cloudflare/kumo", category: "Input", props: { align: { type: "enum", optional: true, description: "How to align the popup relative to the specified side.", values: ["start", "center", "end"] }, alignItemWithTrigger: { type: "boolean", optional: true, description: "Whether the positioner overlaps the trigger so the selected item's text is aligned with the trigger's value text. This only applies to mouse input and is automatically disabled if there is not enough space." }, alignOffset: { type: "number | OffsetFunction", optional: true, description: "Additional offset along the alignment axis in pixels. Also accepts a function that returns the offset to read the dimensions of the anchor and positioner elements, along with its side and alignment.\n\nThe function takes a `data` object parameter with the following properties:\n- `data.anchor`: the dimensions of the anchor element with properties `width` and `height`.\n- `data.positioner`: the dimensions of the positioner element with properties `width` and `height`.\n- `data.side`: which side of the anchor element the positioner is aligned against.\n- `data.align`: how the positioner is aligned relative to the specified side." }, anchor: { type: "ReactNode", optional: true, description: "An element to position the popup against. By default, the popup will be positioned against the trigger." }, arrowPadding: { type: "number", optional: true, description: "Minimum distance to maintain between the arrow and the edges of the popup.\n\nUse it to prevent the arrow element from hanging out of the rounded corners of a popup." }, collisionAvoidance: { type: "CollisionAvoidance", optional: true, description: "Determines how to handle collisions when positioning the popup.\n\n`side` controls overflow on the preferred placement axis (`top`/`bottom` or `left`/`right`):\n- `'flip'`: keep the requested side when it fits; otherwise try the opposite side   (`top` and `bottom`, or `left` and `right`).\n- `'shift'`: never change side; keep the requested side and move the popup within   the clipping boundary so it stays visible.\n- `'none'`: do not correct side-axis overflow.\n\n`align` controls overflow on the alignment axis (`start`/`center`/`end`):\n- `'flip'`: keep side, but swap `start` and `end` when the requested alignment overflows.\n- `'shift'`: keep side and requested alignment, then nudge the popup along the   alignment axis to fit.\n- `'none'`: do not correct alignment-axis overflow.\n\n`fallbackAxisSide` controls fallback behavior on the perpendicular axis when the preferred axis cannot fit:\n- `'start'`: allow perpendicular fallback and try the logical start side first   (`top` before `bottom`, or `left` before `right` in LTR).\n- `'end'`: allow perpendicular fallback and try the logical end side first   (`bottom` before `top`, or `right` before `left` in LTR).\n- `'none'`: do not fallback to the perpendicular axis.\n\nWhen `side` is `'shift'`, explicitly setting `align` only supports `'shift'` or `'none'`. If `align` is omitted, it defaults to `'flip'`." }, collisionBoundary: { type: "Boundary", optional: true, description: "An element or a rectangle that delimits the area that the popup is confined to." }, collisionPadding: { type: "Padding", optional: true, description: "Additional space to maintain from the edge of the collision boundary." }, disableAnchorTracking: { type: "boolean", optional: true, description: "Whether to disable the popup from tracking any layout shift of its positioning anchor." }, positionMethod: { type: "enum", optional: true, description: "Determines which CSS `position` property to use.", values: ["absolute", "fixed"] }, side: { type: "enum", optional: true, description: "Which side of the anchor element to align the popup against. May automatically change to avoid collisions.", values: ["top", "bottom", "left", "right", "inline-end", "inline-start"] }, sideOffset: { type: "number | OffsetFunction", optional: true, description: "Distance between the anchor and the popup in pixels. Also accepts a function that returns the distance to read the dimensions of the anchor and positioner elements, along with its side and alignment.\n\nThe function takes a `data` object parameter with the following properties:\n- `data.anchor`: the dimensions of the anchor element with properties `width` and `height`.\n- `data.positioner`: the dimensions of the positioner element with properties `width` and `height`.\n- `data.side`: which side of the anchor element the positioner is aligned against.\n- `data.align`: how the positioner is aligned relative to the specified side." }, sticky: { type: "boolean", optional: true, description: "Whether to maintain the popup in the viewport after the anchor element was scrolled out of view." }, className: { type: "string", optional: true, description: "Additional CSS classes merged via `cn()`." }, render: { type: "ReactNode", optional: true, description: "Replaces the trigger element while preserving Select behavior. Set the trigger's `id` with Select's `id` prop: Base UI does not see an `id` set here, so clicking the label would not focus the trigger." }, size: { type: "enum", optional: true, description: "Size of the select trigger. Matches Input component sizes.", values: ["xs", "sm", "base", "lg"], default: "base" }, label: { type: "ReactNode", optional: true, description: "Label content for the select. When provided, enables the Field wrapper with a visible label above the select. For accessibility without a visible label, use `aria-label` instead." }, hideLabel: { type: "boolean", optional: true }, placeholder: { type: "string", optional: true, description: "Placeholder text shown when no value is selected." }, loading: { type: "boolean", optional: true, description: "When `true`, shows a skeleton loader in place of the selected value." }, disabled: { type: "boolean", optional: true, description: "Whether the select is disabled." }, required: { type: "boolean", optional: true, description: 'Whether the select is required. When `false`, shows "(optional)" text.' }, labelTooltip: { type: "ReactNode", optional: true, description: "Tooltip content displayed next to the label via an info icon." }, value: { type: "T", optional: true, description: "Currently selected value (controlled mode)." }, children: { type: "ReactNode", optional: true, description: "`Select.Option` elements to render in the dropdown." }, description: { type: "ReactNode", optional: true, description: "Helper text displayed below the select." }, error: { type: "string | object", optional: true, description: "Error message string or validation error object with `match` key." }, onValueChange: { type: "(value: T) => void", description: "Callback when selection changes" }, defaultValue: { type: "T", description: "Initial value for uncontrolled mode" }, renderValue: { type: "(value: T) => ReactNode", description: "A function that returns a ReactNode to format the selected value in the trigger. Required when using object values. Use `placeholder` for the empty state." }, items: { type: "Record<string, string> | Array<{ label: ReactNode; value: T }>", description: 'Data structure of items rendered in the popup. Accepts a plain object map (`{ key: "Label" }`) or an array of `{ label, value }` for object/complex values.' }, isItemEqualToValue: { type: "(item: T, value: T) => boolean", description: "Custom equality function for comparing items. Required when value is an object, since object identity (`===`) won't match across renders." } }, examples: ['<Select\n      label="Favorite Fruit"\n      className="w-[200px]"\n      value={value}\n      onValueChange={(v) => setValue(v ?? "apple")}\n      items={{ apple: "Apple", banana: "Banana", cherry: "Cherry" }}\n    />', '<div className="grid gap-4">\n      <div className="flex items-center gap-3">\n        <span className="w-10 text-sm text-kumo-subtle">xs</span>\n        <Select\n          aria-label="Select size xs"\n          size="xs"\n          className="w-[200px]"\n          placeholder="Choose..."\n          items={{ a: "Option A", b: "Option B" }}\n        />\n      </div>\n      <div className="flex items-center gap-3">\n        <span className="w-10 text-sm text-kumo-subtle">sm</span>\n        <Select\n          aria-label="Select size sm"\n          size="sm"\n          className="w-[200px]"\n          placeholder="Choose..."\n          items={{ a: "Option A", b: "Option B" }}\n        />\n      </div>\n      <div className="flex items-center gap-3">\n        <span className="w-10 text-sm text-kumo-subtle">base</span>\n        <Select\n          aria-label="Select size base"\n          size="base"\n          className="w-[200px]"\n          placeholder="Choose..."\n          items={{ a: "Option A", b: "Option B" }}\n        />\n      </div>\n      <div className="flex items-center gap-3">\n        <span className="w-10 text-sm text-kumo-subtle">lg</span>\n        <Select\n          aria-label="Select size lg"\n          size="lg"\n          className="w-[200px]"\n          placeholder="Choose..."\n          items={{ a: "Option A", b: "Option B" }}\n        />\n      </div>\n    </div>', '<Select\n      aria-label="Select a fruit"\n      className="w-[200px]"\n      value={value}\n      onValueChange={(v) => setValue(v ?? "apple")}\n      items={{ apple: "Apple", banana: "Banana", cherry: "Cherry" }}\n    />', '<Select\n      label="Issue Type"\n      description="Choose the category that best describes your issue"\n      className="w-[280px]"\n      value={value}\n      onValueChange={(v) => setValue(v as string | null)}\n      items={{\n        bug: "Bug",\n        documentation: "Documentation",\n        feature: "Feature",\n      }}\n    />', '<Select\n      label="Issue Type"\n      error="Please select an issue type"\n      className="w-[280px]"\n      value={null}\n      items={{\n        bug: "Bug",\n        documentation: "Documentation",\n        feature: "Feature",\n      }}\n    />', '<Select\n      label="Category"\n      placeholder="Choose a category..."\n      className="w-[200px]"\n      value={value}\n      onValueChange={(v) => setValue(v as string | null)}\n      items={{\n        bug: "Bug",\n        documentation: "Documentation",\n        feature: "Feature",\n      }}\n    />', '<Select\n      label="Priority"\n      labelTooltip="Higher priority issues are addressed first"\n      placeholder="Select priority"\n      className="w-[200px]"\n      value={value}\n      onValueChange={(v) => setValue(v as string | null)}\n      items={{\n        low: "Low",\n        medium: "Medium",\n        high: "High",\n        critical: "Critical",\n      }}\n    />', '<Select\n      label="Language"\n      className="w-[200px]"\n      renderValue={(v) => (\n        <span>\n          {v.emoji} {v.label}\n        </span>\n      )}\n      value={value}\n      onValueChange={(v) => setValue(v as (typeof languages)[0])}\n    >\n      {languages.map((language) => (\n        <Select.Option key={language.value} value={language}>\n          {language.emoji} {language.label}\n        </Select.Option>\n      ))}\n    </Select>', '<Select aria-label="Loading select" className="w-[200px]" loading />', '<Select\n      label="Assignee"\n      className="w-[200px]"\n      loading={loading}\n      value={value}\n      onValueChange={(v) => setValue(v as string | null)}\n      placeholder="Select assignee"\n      items={items}\n    />', '<Select\n      label="Visible Columns"\n      className="w-[250px]"\n      multiple\n      renderValue={(value) => {\n        if (value.length > 3) {\n          return (\n            <span className="line-clamp-1">\n              {value.slice(0, 2).join(", ") + ` and ${value.length - 2} more`}\n            </span>\n          );\n        }\n        return <span>{value.join(", ")}</span>;\n      }}\n      value={value}\n      onValueChange={(v) => setValue(v as string[])}\n    >\n      <Select.Option value="Name">Name</Select.Option>\n      <Select.Option value="Location">Location</Select.Option>\n      <Select.Option value="Size">Size</Select.Option>\n      <Select.Option value="Read">Read</Select.Option>\n      <Select.Option value="Write">Write</Select.Option>\n      <Select.Option value="CreatedAt">Created At</Select.Option>\n    </Select>', '<Select\n      label="Compliance Frameworks"\n      className="w-[280px]"\n      multiple\n      value={value}\n      onValueChange={(v) => setValue(v as string[])}\n    >\n      <Select.Option value="European Union Privacy Regulation">\n        European Union Privacy Regulation\n      </Select.Option>\n      <Select.Option value="California Consumer Protection Act">\n        California Consumer Protection Act\n      </Select.Option>\n      <Select.Option value="Health Insurance Portability Act">\n        Health Insurance Portability Act\n      </Select.Option>\n      <Select.Option value="Payment Card Industry Standard">\n        Payment Card Industry Standard\n      </Select.Option>\n    </Select>', '<Select\n      label="Issue Types"\n      className="w-[220px]"\n      multiple\n      renderValue={(selected) => (\n        <span className="flex items-center gap-2">\n          <span>Issue Types</span>\n          {selected.length > 0 && (\n            <Badge variant="neutral">{selected.length}</Badge>\n          )}\n        </span>\n      )}\n      value={value}\n      onValueChange={(v) => setValue(v as string[])}\n    >\n      {allOptions.map((option) => (\n        <Select.Option key={option.value} value={option.value}>\n          {option.label}\n        </Select.Option>\n      ))}\n    </Select>', '<Select\n      label="Author"\n      description="Select the primary author for this document"\n      placeholder="Select an author"\n      className="w-[200px]"\n      onValueChange={(v) => setValue(v as (typeof authors)[0] | null)}\n      value={value}\n      isItemEqualToValue={(item, value) => item?.id === value?.id}\n      renderValue={(author) => author.name}\n    >\n      {authors.map((author) => (\n        <Select.Option key={author.id} value={author}>\n          <div className="flex w-[300px] items-center justify-between gap-2">\n            <Text>{author.name}</Text>\n            <Text variant="secondary">{author.title}</Text>\n          </div>\n        </Select.Option>\n      ))}\n    </Select>', '<Select\n      label="Deployment Region"\n      placeholder="Choose a region..."\n      className="w-[250px]"\n      value={value}\n      onValueChange={(v) => setValue(v as Region | null)}\n      isItemEqualToValue={(item, val) => item.value === val.value}\n    >\n      {regions.map((region) => (\n        <Select.Option\n          key={region.value}\n          value={region}\n          disabled={region.disabled}\n        >\n          {region.label}\n        </Select.Option>\n      ))}\n    </Select>', '<Select\n      label="Plan"\n      className="w-[200px]"\n      value={value}\n      onValueChange={(v) => setValue(v as string | null)}\n      items={{\n        free: "Free",\n        pro: "Pro",\n        business: { label: "Business", disabled: true },\n        enterprise: { label: "Enterprise", disabled: true },\n      }}\n    />', '<Select\n      label="Food"\n      placeholder="Pick a food..."\n      className="w-[220px]"\n      value={value}\n      onValueChange={(v) => setValue(v as Food | null)}\n      isItemEqualToValue={(item, val) => item.value === val.value}\n    >\n      <Select.Group>\n        <Select.GroupLabel>Fruits</Select.GroupLabel>\n        {foods.fruits.map((food) => (\n          <Select.Option key={food.value} value={food}>\n            {food.label}\n          </Select.Option>\n        ))}\n      </Select.Group>\n      <Select.Separator />\n      <Select.Group>\n        <Select.GroupLabel>Vegetables</Select.GroupLabel>\n        {foods.vegetables.map((food) => (\n          <Select.Option key={food.value} value={food}>\n            {food.label}\n          </Select.Option>\n        ))}\n      </Select.Group>\n    </Select>', '<Select\n      label="Server Region"\n      placeholder="Select a region..."\n      className="w-[260px]"\n      value={value}\n      onValueChange={(v) => setValue(v as ServerRegion | null)}\n      isItemEqualToValue={(item, val) => item.value === val.value}\n    >\n      <Select.Group>\n        <Select.GroupLabel>Available</Select.GroupLabel>\n        {serverRegions.available.map((region) => (\n          <Select.Option key={region.value} value={region}>\n            {region.label}\n          </Select.Option>\n        ))}\n      </Select.Group>\n      <Select.Separator />\n      <Select.Group>\n        <Select.GroupLabel>Unavailable</Select.GroupLabel>\n        {serverRegions.unavailable.map((region) => (\n          <Select.Option key={region.value} value={region} disabled>\n            {region.label}\n          </Select.Option>\n        ))}\n      </Select.Group>\n    </Select>', '<Select\n      label="Long List Select"\n      description="Tests scrolling behavior with many options"\n      placeholder="Choose an option..."\n      className="w-[220px]"\n      value={value}\n      onValueChange={(v) => setValue(v as LongListItem | null)}\n      isItemEqualToValue={(item, val) => item.value === val.value}\n    >\n      {longListItems.map((item) => (\n        <Select.Option key={item.value} value={item}>\n          {item.label}\n        </Select.Option>\n      ))}\n    </Select>', '<div className="grid gap-4 sm:grid-cols-2">\n      <Select\n        label="side=bottom (default)"\n        className="w-[200px]"\n        defaultValue="earth"\n        items={planets}\n      />\n      <Select\n        label="side=top"\n        side="top"\n        className="w-[200px]"\n        defaultValue="earth"\n        items={planets}\n      />\n      <Select\n        label="align=end"\n        align="end"\n        className="w-[200px]"\n        defaultValue="earth"\n        items={planets}\n      />\n      <Select\n        label="sideOffset=12"\n        sideOffset={12}\n        className="w-[200px]"\n        defaultValue="earth"\n        items={planets}\n      />\n    </div>', '<div className="flex flex-wrap items-start gap-8">\n      <Select\n        label="Anchored (default)"\n        description="Opens below the trigger"\n        className="w-[200px]"\n        defaultValue="mars"\n        items={planets}\n      />\n      <Select\n        label="Aligned to selection"\n        description="Selected option lands on the trigger"\n        alignItemWithTrigger\n        className="w-[200px]"\n        defaultValue="mars"\n        items={planets}\n      />\n    </div>'], colors: ["bg-kumo-base", "bg-kumo-control", "bg-kumo-hairline", "bg-kumo-tint", "border-kumo-line", "ring-kumo-brand", "ring-kumo-danger", "ring-kumo-focus", "ring-kumo-line", "text-kumo-danger", "text-kumo-default", "text-kumo-placeholder", "text-kumo-subtle"], subComponents: { Option: { name: "Option", description: "Option sub-component", props: {} }, Group: { name: "Group", description: "Group sub-component", props: {} }, GroupLabel: { name: "GroupLabel", description: "GroupLabel sub-component", props: {} }, Separator: { name: "Separator", description: "Separator sub-component", props: {} } }, styling: { trigger: { height: 36, paddingX: 12, borderRadius: 8, background: "bg-kumo-control", text: "text-color-surface", ring: "color-border", fontSize: 16, fontWeight: 400 }, stateTokens: { focus: { ring: "color-active" }, disabled: { opacity: 0.5 } }, icons: { caret: { name: "ph-caret-up-down", size: 20 }, check: { name: "ph-check", size: 20 } }, popup: { background: "bg-kumo-base", ring: "border-kumo-line", borderRadius: 8, padding: 6 }, option: { paddingX: 8, paddingY: 6, borderRadius: 4, fontSize: 16, highlightBackground: "color-surface-secondary" } } }, SensitiveInput: { name: "SensitiveInput", type: "component", description: "Password/secret input that masks its value by default and reveals on click. Includes a built-in copy-to-clipboard button on hover.", importPath: "@cloudflare/kumo", category: "Input", props: { alt: { type: "string", optional: true }, autoComplete: { type: "React.HTMLInputAutoCompleteAttribute", optional: true }, checked: { type: "boolean", optional: true }, disabled: { type: "boolean", optional: true }, height: { type: "number | string", optional: true }, list: { type: "string", optional: true }, name: { type: "string", optional: true }, placeholder: { type: "string", optional: true }, readOnly: { type: "boolean", optional: true }, required: { type: "boolean", optional: true }, width: { type: "number | string", optional: true }, className: { type: "string", optional: true }, id: { type: "string", optional: true }, lang: { type: "string", optional: true }, title: { type: "string", optional: true }, children: { type: "ReactNode", optional: true }, value: { type: "string", optional: true, description: "Controlled value" }, size: { type: "enum", optional: true, description: 'Size of the input.\n- `"xs"` \u2014 Extra small for compact UIs\n- `"sm"` \u2014 Small for secondary fields\n- `"base"` \u2014 Default input size\n- `"lg"` \u2014 Large for prominent fields', values: ["xs", "sm", "base", "lg"], default: "base" }, variant: { type: "enum", optional: true, description: 'Style variant of the input.\n- `"default"` \u2014 Default input appearance\n- `"error"` \u2014 Error state for validation failures', values: ["default", "error"], default: "default" }, label: { type: "ReactNode", optional: true, description: "Label content for the input (enables Field wrapper and sets masked state label) - can be a string or any React node" }, labelTooltip: { type: "ReactNode", optional: true, description: "Tooltip content to display next to the label via an info icon" }, description: { type: "ReactNode", optional: true, description: "Helper text displayed below the input" }, error: { type: "string | object", optional: true, description: "Error message or validation error object" } }, examples: ['<div className="w-80">\n      <SensitiveInput label="API Key" defaultValue="sk_live_abc123xyz789" />\n    </div>', '<div className="flex flex-col gap-4">\n      {sizes.map((size) => (\n        <div key={size} className="flex items-center gap-2">\n          <span className="w-12 text-sm text-kumo-subtle">{size}</span>\n          <SensitiveInput\n            label={`${size} size`}\n            size={size}\n            defaultValue="secret-api-key-123"\n          />\n        </div>\n      ))}\n    </div>', '<div className="flex w-80 flex-col gap-4">\n      <SensitiveInput\n        label="Controlled Secret"\n        value={value}\n        onValueChange={setValue}\n      />\n      <div className="text-sm text-kumo-subtle">\n        Current value: <code className="text-kumo-default">{value}</code>\n      </div>\n      <div className="flex gap-2">\n        <Button\n          onClick={() => setValue("new-secret-" + Date.now())}\n          variant="primary"\n          size="sm"\n        >\n          Change value\n        </Button>\n        <Button onClick={() => setValue("")} variant="secondary" size="sm">\n          Clear\n        </Button>\n      </div>\n    </div>', `<div className="flex w-80 flex-col gap-4">
      <SensitiveInput
        label="Error State"
        variant="error"
        defaultValue="invalid-key"
        error="This API key is not valid"
      />
      <SensitiveInput label="Disabled" defaultValue="cannot-edit" disabled />
      <SensitiveInput
        label="Read-only"
        defaultValue="view-only-secret-key"
        readOnly
      />
      <SensitiveInput
        label="With Description"
        defaultValue="my-secret-value"
        description="Keep this value secure and don't share it"
      />
    </div>`], colors: ["bg-kumo-brand", "bg-kumo-control", "outline-kumo-focus", "ring-kumo-brand", "ring-kumo-focus", "text-kumo-default", "text-kumo-subtle"] }, Sidebar: { name: "Sidebar", type: "component", description: "Sidebar \u2014 responsive navigation panel with expand/collapse support.", importPath: "@cloudflare/kumo", category: "Navigation", props: { defaultOpen: { type: "boolean", optional: true, description: "Initial open state when uncontrolled." }, open: { type: "boolean", optional: true, description: "Controlled open state." }, variant: { type: "enum", optional: true, description: "Sidebar layout variant.", values: ["sidebar", "floating", "inset"], descriptions: { sidebar: "Standard sidebar with border separator", floating: "Floating sidebar with shadow and rounded corners", inset: "Inset sidebar within the content area" }, default: "sidebar" }, side: { type: "enum", optional: true, description: "Which side the sidebar is on.", values: ["left", "right"], descriptions: { left: "Left-aligned sidebar", right: "Right-aligned sidebar" }, default: "left" }, collapsible: { type: "enum", optional: true, values: ["icon", "offcanvas", "none"], descriptions: { icon: "Collapses to show icons only", offcanvas: "Slides off screen when collapsed", none: "Cannot be collapsed" }, default: "icon" }, resizable: { type: "boolean", optional: true, description: "Enable drag-to-resize on the sidebar edge." }, defaultWidth: { type: "number", optional: true, description: "Initial width in pixels when resizable." }, minWidth: { type: "number", optional: true, description: "Minimum width in pixels when resizing." }, maxWidth: { type: "number", optional: true, description: "Maximum width in pixels when resizing." }, contained: { type: "boolean", optional: true, description: "When true, the collapsed sidebar uses absolute positioning instead of fixed, keeping it scoped inside a bounded parent. Useful for demos and embedded sidebars." }, peekable: { type: "boolean", optional: true, description: 'When true, hovering or focusing the collapsed sidebar temporarily expands it. The `state` will be `"peeking"` during the peek. Moving away collapses it back.' }, animationDuration: { type: "number", optional: true, description: "Duration of sidebar expand/collapse animation in milliseconds." }, mobileBreakpoint: { type: "number", optional: true, description: "Viewport width (in px) below which the sidebar renders as a mobile dialog sheet instead of the desktop aside rail." }, children: { type: "ReactNode", optional: true, description: "Content \u2014 typically `<Sidebar>` + main content." }, className: { type: "string", optional: true, description: "Additional CSS classes for the wrapper div." } }, examples: ['<DemoContainer>\n      <Sidebar.Provider contained defaultOpen className="h-full min-h-0!">\n        <Sidebar>\n          <Sidebar.Content>\n            <Sidebar.Group>\n              <Sidebar.GroupLabel>Overview</Sidebar.GroupLabel>\n              <Sidebar.Menu>\n                <Sidebar.MenuButton icon={HouseIcon} active>\n                  Home\n                </Sidebar.MenuButton>\n                <Sidebar.MenuButton icon={ChartBarIcon}>\n                  Analytics\n                </Sidebar.MenuButton>\n                <Sidebar.MenuButton icon={GlobeIcon}>\n                  Domains\n                </Sidebar.MenuButton>\n              </Sidebar.Menu>\n            </Sidebar.Group>\n\n            <Sidebar.Group>\n              <Sidebar.GroupLabel>Build</Sidebar.GroupLabel>\n              <Sidebar.Menu>\n                <Sidebar.MenuItem>\n                  <Sidebar.Collapsible defaultOpen>\n                    <Sidebar.CollapsibleTrigger\n                      render={\n                        <Sidebar.MenuButton icon={CodeIcon}>\n                          Compute\n                          <Sidebar.MenuChevron />\n                        </Sidebar.MenuButton>\n                      }\n                    />\n                    <Sidebar.CollapsibleContent>\n                      <Sidebar.MenuSub>\n                        <Sidebar.MenuSubItem>\n                          <Sidebar.Collapsible>\n                            <Sidebar.CollapsibleTrigger\n                              render={\n                                <Sidebar.MenuSubButton>\n                                  Workers & Pages\n                                  <Sidebar.MenuChevron />\n                                </Sidebar.MenuSubButton>\n                              }\n                            />\n                            <Sidebar.CollapsibleContent>\n                              <Sidebar.MenuSub>\n                                <Sidebar.MenuSubButton>\n                                  Overview\n                                </Sidebar.MenuSubButton>\n                                <Sidebar.MenuSubButton>\n                                  Workers\n                                </Sidebar.MenuSubButton>\n                                <Sidebar.MenuSubButton>\n                                  Pages\n                                </Sidebar.MenuSubButton>\n                              </Sidebar.MenuSub>\n                            </Sidebar.CollapsibleContent>\n                          </Sidebar.Collapsible>\n                        </Sidebar.MenuSubItem>\n                        <Sidebar.MenuSubButton>\n                          Durable Objects\n                        </Sidebar.MenuSubButton>\n                      </Sidebar.MenuSub>\n                    </Sidebar.CollapsibleContent>\n                  </Sidebar.Collapsible>\n                </Sidebar.MenuItem>\n                <Sidebar.MenuButton icon={DatabaseIcon}>\n                  Storage\n                </Sidebar.MenuButton>\n              </Sidebar.Menu>\n            </Sidebar.Group>\n          </Sidebar.Content>\n        </Sidebar>\n        <DemoMain />\n      </Sidebar.Provider>\n    </DemoContainer>', '<DemoContainer>\n      <Sidebar.Provider contained defaultOpen className="h-full min-h-0!">\n        <Sidebar>\n          <Sidebar.Header>\n            <BrandLogo />\n          </Sidebar.Header>\n          <Sidebar.Content>\n            <Sidebar.Group>\n              <Sidebar.Menu>\n                <Sidebar.MenuButton icon={HouseIcon} tooltip="Home" active>\n                  Home\n                </Sidebar.MenuButton>\n                <Sidebar.MenuButton icon={ChartBarIcon} tooltip="Analytics">\n                  Analytics\n                </Sidebar.MenuButton>\n                <Sidebar.MenuButton icon={CodeIcon} tooltip="Compute">\n                  Compute\n                </Sidebar.MenuButton>\n                <Sidebar.MenuButton icon={DatabaseIcon} tooltip="Storage">\n                  Storage\n                </Sidebar.MenuButton>\n              </Sidebar.Menu>\n            </Sidebar.Group>\n          </Sidebar.Content>\n          <DemoSidebarFooter>\n            <Sidebar.Trigger />\n          </DemoSidebarFooter>\n        </Sidebar>\n        <DemoMain>\n          <ToggleButton />\n          <p>Click the button or the sidebar trigger to toggle</p>\n        </DemoMain>\n      </Sidebar.Provider>\n    </DemoContainer>', '<DemoContainer>\n      <Sidebar.Provider contained defaultOpen className="h-full min-h-0!">\n        <Sidebar>\n          <Sidebar.Header>\n            <BrandLogo />\n          </Sidebar.Header>\n          {loading ? (\n            <Sidebar.Loading />\n          ) : (\n            <Sidebar.Content>\n              <Sidebar.Group>\n                <Sidebar.Menu>\n                  <Sidebar.MenuButton icon={HouseIcon} active>\n                    Home\n                  </Sidebar.MenuButton>\n                  <Sidebar.MenuButton icon={ChartBarIcon}>\n                    Analytics\n                  </Sidebar.MenuButton>\n                  <Sidebar.MenuButton icon={CodeIcon}>\n                    Compute\n                  </Sidebar.MenuButton>\n                  <Sidebar.MenuButton icon={DatabaseIcon}>\n                    Storage\n                  </Sidebar.MenuButton>\n                </Sidebar.Menu>\n              </Sidebar.Group>\n            </Sidebar.Content>\n          )}\n          <DemoSidebarFooter>\n            <Sidebar.Trigger />\n          </DemoSidebarFooter>\n        </Sidebar>\n        <DemoMain>\n          <button\n            type="button"\n            onClick={() => setLoading((l) => !l)}\n            className="cursor-pointer rounded-lg border border-kumo-line bg-kumo-base px-3 py-1.5 text-base text-kumo-default transition-colors hover:bg-kumo-tint"\n          >\n            {loading ? "Show loaded nav" : "Show loading"}\n          </button>\n          <p>Toggle to compare the loading state with the loaded nav</p>\n        </DemoMain>\n      </Sidebar.Provider>\n    </DemoContainer>', '<DemoContainer>\n      <Sidebar.Provider\n        contained\n        defaultOpen\n        resizable\n        defaultWidth={240}\n        minWidth={180}\n        maxWidth={400}\n        className="h-full min-h-0!"\n      >\n        <Sidebar>\n          <Sidebar.Header>\n            <BrandLogo />\n          </Sidebar.Header>\n          <Sidebar.Content>\n            <Sidebar.Group>\n              <Sidebar.Menu>\n                <Sidebar.MenuButton icon={HouseIcon} active>\n                  Home\n                </Sidebar.MenuButton>\n                <Sidebar.MenuButton icon={ChartBarIcon}>\n                  Analytics\n                </Sidebar.MenuButton>\n                <Sidebar.MenuButton icon={DatabaseIcon}>\n                  Storage\n                </Sidebar.MenuButton>\n              </Sidebar.Menu>\n            </Sidebar.Group>\n          </Sidebar.Content>\n          <DemoSidebarFooter>\n            <Sidebar.Trigger />\n          </DemoSidebarFooter>\n          <Sidebar.ResizeHandle />\n        </Sidebar>\n        <DemoMain>\n          <p>Drag the sidebar edge to resize</p>\n        </DemoMain>\n      </Sidebar.Provider>\n    </DemoContainer>', '<DemoContainer>\n      <Sidebar.Provider\n        contained\n        defaultOpen\n        side="right"\n        className="h-full min-h-0!"\n      >\n        <DemoMain />\n        <Sidebar>\n          <Sidebar.Content>\n            <Sidebar.Group>\n              <Sidebar.GroupLabel>Details</Sidebar.GroupLabel>\n              <Sidebar.Menu>\n                <Sidebar.MenuButton icon={GearIcon} active>\n                  Properties\n                </Sidebar.MenuButton>\n                <Sidebar.MenuButton icon={ChartBarIcon}>\n                  Metrics\n                </Sidebar.MenuButton>\n                <Sidebar.MenuButton icon={BellIcon}>Alerts</Sidebar.MenuButton>\n              </Sidebar.Menu>\n            </Sidebar.Group>\n          </Sidebar.Content>\n        </Sidebar>\n      </Sidebar.Provider>\n    </DemoContainer>', '<DemoContainer>\n      <Sidebar.Provider\n        contained\n        defaultOpen\n        peekable\n        className="h-full min-h-0!"\n      >\n        <Sidebar>\n          <Sidebar.Header>\n            <BrandLogo />\n          </Sidebar.Header>\n          <Sidebar.Content>\n            <Sidebar.Group>\n              <Sidebar.Menu>\n                <Sidebar.MenuButton icon={HouseIcon} tooltip="Home" active>\n                  Home\n                </Sidebar.MenuButton>\n                <Sidebar.MenuButton icon={ChartBarIcon} tooltip="Analytics">\n                  Analytics\n                </Sidebar.MenuButton>\n                <Sidebar.MenuButton icon={CodeIcon} tooltip="Compute">\n                  Compute\n                </Sidebar.MenuButton>\n                <Sidebar.MenuButton icon={DatabaseIcon} tooltip="Storage">\n                  Storage\n                </Sidebar.MenuButton>\n              </Sidebar.Menu>\n            </Sidebar.Group>\n          </Sidebar.Content>\n          <DemoSidebarFooter>\n            <Sidebar.Trigger />\n          </DemoSidebarFooter>\n        </Sidebar>\n        <DemoMain>\n          <PeekStateIndicator />\n        </DemoMain>\n      </Sidebar.Provider>\n    </DemoContainer>', '<div className="relative h-[420px] w-full overflow-hidden rounded-lg border border-kumo-line bg-kumo-base">\n      <Sidebar.Provider contained defaultOpen className="h-full min-h-0!">\n        <Sidebar>\n          <Sidebar.Header>\n            <BrandLogo />\n          </Sidebar.Header>\n          <Sidebar.Content>\n            <Sidebar.Group>\n              <Sidebar.GroupLabel>Overview</Sidebar.GroupLabel>\n              <Sidebar.Menu>\n                <Sidebar.MenuButton icon={HouseIcon} active>\n                  Home\n                </Sidebar.MenuButton>\n                <Sidebar.MenuButton icon={ChartBarIcon}>\n                  Analytics\n                </Sidebar.MenuButton>\n                <Sidebar.MenuButton icon={GlobeIcon}>\n                  Domains\n                </Sidebar.MenuButton>\n              </Sidebar.Menu>\n            </Sidebar.Group>\n\n            <Sidebar.Group>\n              <Sidebar.GroupLabel>Platform</Sidebar.GroupLabel>\n              <Sidebar.Menu>\n                <Sidebar.MenuButton icon={DatabaseIcon}>\n                  Storage\n                </Sidebar.MenuButton>\n                <Sidebar.MenuButton icon={ShieldCheckIcon}>\n                  Security\n                </Sidebar.MenuButton>\n                <Sidebar.MenuButton icon={LockIcon}>\n                  Zero Trust\n                </Sidebar.MenuButton>\n                <Sidebar.MenuButton icon={GearIcon}>\n                  Settings\n                </Sidebar.MenuButton>\n              </Sidebar.Menu>\n            </Sidebar.Group>\n\n            <Sidebar.Group>\n              <Sidebar.GroupLabel>Build</Sidebar.GroupLabel>\n              <Sidebar.Menu>\n                <Sidebar.MenuItem>\n                  <Sidebar.Collapsible autoScrollOnOpen>\n                    <Sidebar.CollapsibleTrigger\n                      render={\n                        <Sidebar.MenuButton icon={CodeIcon}>\n                          Workers\n                          <Sidebar.MenuChevron />\n                        </Sidebar.MenuButton>\n                      }\n                    />\n                    <Sidebar.CollapsibleContent>\n                      <Sidebar.MenuSub>\n                        <Sidebar.MenuSubButton>Overview</Sidebar.MenuSubButton>\n                        <Sidebar.MenuSubButton>\n                          Deployments\n                        </Sidebar.MenuSubButton>\n                        <Sidebar.MenuSubButton>\n                          Observability\n                        </Sidebar.MenuSubButton>\n                        <Sidebar.MenuSubButton>Settings</Sidebar.MenuSubButton>\n                      </Sidebar.MenuSub>\n                    </Sidebar.CollapsibleContent>\n                  </Sidebar.Collapsible>\n                </Sidebar.MenuItem>\n                <Sidebar.MenuButton icon={CubeIcon}>\n                  Containers\n                  <Sidebar.MenuBadge>Beta</Sidebar.MenuBadge>\n                </Sidebar.MenuButton>\n              </Sidebar.Menu>\n            </Sidebar.Group>\n          </Sidebar.Content>\n          <DemoSidebarFooter>\n            <Sidebar.Trigger />\n          </DemoSidebarFooter>\n        </Sidebar>\n        <DemoMain>\n          <p>Open Workers near the bottom of the list</p>\n        </DemoMain>\n      </Sidebar.Provider>\n    </div>', '<DemoContainer>\n      <Sidebar.Provider\n        contained\n        defaultOpen\n        className="h-full min-h-0!"\n        onOpenChangeComplete={(open) => {\n          setCompletion(`Sidebar ${open ? "opened" : "collapsed"}.`);\n        }}\n      >\n        <Sidebar>\n          <Sidebar.Content>\n            <Sidebar.Group>\n              <Sidebar.GroupLabel>Overview</Sidebar.GroupLabel>\n              <Sidebar.Menu>\n                <Sidebar.MenuButton icon={HouseIcon} active>\n                  Home\n                </Sidebar.MenuButton>\n                <Sidebar.MenuItem>\n                  <Sidebar.Collapsible\n                    onOpenChangeComplete={(open) => {\n                      setCompletion(\n                        `Compute section ${open ? "opened" : "collapsed"}.`,\n                      );\n                    }}\n                  >\n                    <Sidebar.CollapsibleTrigger\n                      render={\n                        <Sidebar.MenuButton icon={CodeIcon}>\n                          Compute\n                          <Sidebar.MenuChevron />\n                        </Sidebar.MenuButton>\n                      }\n                    />\n                    <Sidebar.CollapsibleContent>\n                      <Sidebar.MenuSub>\n                        <Sidebar.MenuSubButton>Workers</Sidebar.MenuSubButton>\n                        <Sidebar.MenuSubButton>Pages</Sidebar.MenuSubButton>\n                      </Sidebar.MenuSub>\n                    </Sidebar.CollapsibleContent>\n                  </Sidebar.Collapsible>\n                </Sidebar.MenuItem>\n              </Sidebar.Menu>\n            </Sidebar.Group>\n          </Sidebar.Content>\n          <DemoSidebarFooter>\n            <Sidebar.Trigger />\n          </DemoSidebarFooter>\n        </Sidebar>\n        <DemoMain>\n          <p aria-live="polite">{completion}</p>\n          <p>\n            Toggle the sidebar or open Compute to see the completion callback.\n          </p>\n        </DemoMain>\n      </Sidebar.Provider>\n    </DemoContainer>', '<DemoContainer>\n      <Sidebar.Provider contained defaultOpen className="h-full min-h-0!">\n        <Sidebar>\n          <Sidebar.Header>\n            <button\n              type="button"\n              onClick={() =>\n                setSurface((s) => (s === "account" ? "zone" : "account"))\n              }\n              className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-kumo-default transition-colors hover:bg-kumo-tint"\n            >\n              <ArrowsLeftRightIcon className="size-4 shrink-0 text-kumo-brand" />\n              <span className="flex-1 text-left font-semibold text-kumo-strong">\n                {surface === "account" ? "Account Nav" : "Zone Nav"}\n              </span>\n            </button>\n          </Sidebar.Header>\n\n          <Sidebar.SlidingViews\n            activeKey={surface}\n            direction={surface === "zone" ? "left" : "right"}\n          >\n            <Sidebar.SlidingView value="account">\n              <Sidebar.Content>\n                <Sidebar.Group>\n                  <Sidebar.GroupLabel>Account</Sidebar.GroupLabel>\n                  <Sidebar.Menu>\n                    <Sidebar.MenuButton icon={HouseIcon} active>\n                      Home\n                    </Sidebar.MenuButton>\n                    <Sidebar.MenuButton icon={UserIcon}>\n                      Members\n                    </Sidebar.MenuButton>\n                    <Sidebar.MenuButton icon={ChartBarIcon}>\n                      Analytics\n                    </Sidebar.MenuButton>\n                    <Sidebar.MenuButton icon={GearIcon}>\n                      Settings\n                    </Sidebar.MenuButton>\n                  </Sidebar.Menu>\n                </Sidebar.Group>\n              </Sidebar.Content>\n            </Sidebar.SlidingView>\n\n            <Sidebar.SlidingView value="zone">\n              <Sidebar.Content>\n                <Sidebar.Group>\n                  <Sidebar.GroupLabel>Zone</Sidebar.GroupLabel>\n                  <Sidebar.Menu>\n                    <Sidebar.MenuButton icon={GlobeIcon} active>\n                      Overview\n                    </Sidebar.MenuButton>\n                    <Sidebar.MenuButton icon={ShieldCheckIcon}>\n                      Security\n                    </Sidebar.MenuButton>\n                    <Sidebar.MenuButton icon={LockIcon}>\n                      SSL/TLS\n                    </Sidebar.MenuButton>\n                    <Sidebar.MenuButton icon={DatabaseIcon}>\n                      Caching\n                    </Sidebar.MenuButton>\n                  </Sidebar.Menu>\n                </Sidebar.Group>\n              </Sidebar.Content>\n            </Sidebar.SlidingView>\n          </Sidebar.SlidingViews>\n        </Sidebar>\n        <DemoMain>\n          <div className="flex flex-col items-center gap-2">\n            <p className="font-medium text-kumo-default">\n              Active: {surface === "account" ? "Account" : "Zone"} surface\n            </p>\n            <p>Click the header button to slide between views</p>\n          </div>\n        </DemoMain>\n      </Sidebar.Provider>\n    </DemoContainer>', '<DemoContainer>\n      <Sidebar.Provider\n        contained\n        defaultOpen\n        peekable\n        className="h-full min-h-0!"\n      >\n        <Sidebar>\n          <Sidebar.Header>\n            <AccountSwitcher />\n          </Sidebar.Header>\n          <Sidebar.SlidingViews\n            activeKey={surface}\n            direction={surface === "domain" ? "left" : "right"}\n          >\n            <Sidebar.SlidingView value="account">\n              <Sidebar.Content>\n                <Sidebar.Group>\n                  <Sidebar.Menu>\n                    <Sidebar.MenuButton\n                      icon={MagnifyingGlassIcon}\n                      tooltip="Search"\n                      className="mb-3 ring ring-kumo-line transition-[margin] duration-(--sidebar-animation-duration) group-data-[state=collapsed]/sidebar:mb-0 group-data-[state=collapsed]/sidebar:ring-transparent"\n                    >\n                      Quick search&hellip;\n                    </Sidebar.MenuButton>\n                  </Sidebar.Menu>\n                </Sidebar.Group>\n                <Sidebar.Group>\n                  <Sidebar.Menu>\n                    <Sidebar.MenuButton icon={HouseIcon} active>\n                      Home\n                    </Sidebar.MenuButton>\n                    <Sidebar.MenuButton icon={ChartBarIcon}>\n                      Analytics & Logs\n                    </Sidebar.MenuButton>\n                    <Sidebar.MenuButton\n                      icon={GlobeIcon}\n                      onClick={() => setSurface("domain")}\n                    >\n                      Domains\n                    </Sidebar.MenuButton>\n                  </Sidebar.Menu>\n                </Sidebar.Group>\n\n                <Sidebar.Group>\n                  <Sidebar.GroupLabel>Build</Sidebar.GroupLabel>\n                  <Sidebar.Menu>\n                    <Sidebar.MenuItem>\n                      <Sidebar.Collapsible defaultOpen>\n                        <Sidebar.CollapsibleTrigger\n                          render={\n                            <Sidebar.MenuButton icon={CodeIcon}>\n                              Compute\n                              <Sidebar.MenuChevron />\n                            </Sidebar.MenuButton>\n                          }\n                        />\n                        <Sidebar.CollapsibleContent>\n                          <Sidebar.MenuSub>\n                            <Sidebar.MenuSubItem>\n                              <Sidebar.Collapsible>\n                                <Sidebar.CollapsibleTrigger\n                                  render={\n                                    <Sidebar.MenuSubButton>\n                                      Workers & Pages\n                                      <Sidebar.MenuChevron />\n                                    </Sidebar.MenuSubButton>\n                                  }\n                                />\n                                <Sidebar.CollapsibleContent>\n                                  <Sidebar.MenuSub>\n                                    <Sidebar.MenuSubButton>\n                                      Overview\n                                    </Sidebar.MenuSubButton>\n                                    <Sidebar.MenuSubButton>\n                                      Workers\n                                    </Sidebar.MenuSubButton>\n                                    <Sidebar.MenuSubButton>\n                                      Pages\n                                    </Sidebar.MenuSubButton>\n                                  </Sidebar.MenuSub>\n                                </Sidebar.CollapsibleContent>\n                              </Sidebar.Collapsible>\n                            </Sidebar.MenuSubItem>\n                            <Sidebar.MenuSubButton>\n                              Durable Objects\n                            </Sidebar.MenuSubButton>\n                            <Sidebar.MenuSubButton>\n                              Containers\n                              <Sidebar.MenuBadge>Beta</Sidebar.MenuBadge>\n                            </Sidebar.MenuSubButton>\n                          </Sidebar.MenuSub>\n                        </Sidebar.CollapsibleContent>\n                      </Sidebar.Collapsible>\n                    </Sidebar.MenuItem>\n                    <Sidebar.MenuButton icon={DatabaseIcon}>\n                      Storage\n                    </Sidebar.MenuButton>\n                  </Sidebar.Menu>\n                </Sidebar.Group>\n\n                <Sidebar.Group>\n                  <Sidebar.GroupLabel>Protect & Connect</Sidebar.GroupLabel>\n                  <Sidebar.Menu>\n                    <Sidebar.MenuButton icon={ShieldCheckIcon}>\n                      Security\n                    </Sidebar.MenuButton>\n                    <Sidebar.MenuButton icon={LockIcon}>\n                      Zero Trust\n                      <Sidebar.MenuBadge>Beta</Sidebar.MenuBadge>\n                    </Sidebar.MenuButton>\n                  </Sidebar.Menu>\n                </Sidebar.Group>\n              </Sidebar.Content>\n            </Sidebar.SlidingView>\n\n            <Sidebar.SlidingView value="domain">\n              <Sidebar.Content>\n                <Sidebar.Group>\n                  <Sidebar.Menu>\n                    <Sidebar.MenuButton\n                      icon={ArrowLeftIcon}\n                      onClick={() => setSurface("account")}\n                    >\n                      Back\n                    </Sidebar.MenuButton>\n                  </Sidebar.Menu>\n                </Sidebar.Group>\n                <Sidebar.Group>\n                  <Sidebar.GroupLabel>example.com</Sidebar.GroupLabel>\n                  <Sidebar.Menu>\n                    <Sidebar.MenuButton icon={GlobeIcon} active>\n                      Overview\n                    </Sidebar.MenuButton>\n                    <Sidebar.MenuButton icon={ShieldCheckIcon}>\n                      Security\n                    </Sidebar.MenuButton>\n                    <Sidebar.MenuButton icon={LockIcon}>\n                      SSL/TLS\n                    </Sidebar.MenuButton>\n                    <Sidebar.MenuButton icon={ChartBarIcon}>\n                      Analytics\n                    </Sidebar.MenuButton>\n                    <Sidebar.MenuButton icon={DatabaseIcon}>\n                      Caching\n                    </Sidebar.MenuButton>\n                  </Sidebar.Menu>\n                </Sidebar.Group>\n              </Sidebar.Content>\n            </Sidebar.SlidingView>\n          </Sidebar.SlidingViews>\n\n          <DemoSidebarFooter>\n            <Sidebar.Trigger />\n          </DemoSidebarFooter>\n        </Sidebar>\n        <DemoMain />\n      </Sidebar.Provider>\n    </DemoContainer>', '<DemoContainer>\n      <Sidebar.Provider contained defaultOpen className="h-full min-h-0!">\n        <Sidebar>\n          <Sidebar.Header>\n            <BrandLogo />\n          </Sidebar.Header>\n          <Sidebar.Content>\n            <Sidebar.Group>\n              <Sidebar.Menu>\n                {LONG_NAV_ITEMS.map((label, idx) => (\n                  <Sidebar.MenuButton\n                    key={label}\n                    icon={idx === 0 ? HouseIcon : GlobeIcon}\n                    active={idx === 0}\n                    itemId={ANCHOR_ID_BY_LABEL[label]}\n                  >\n                    {label}\n                  </Sidebar.MenuButton>\n                ))}\n              </Sidebar.Menu>\n            </Sidebar.Group>\n          </Sidebar.Content>\n          <DemoSidebarFooter>\n            <Sidebar.Trigger />\n          </DemoSidebarFooter>\n        </Sidebar>\n        <DemoMain>\n          <ScrollToItemControls />\n        </DemoMain>\n      </Sidebar.Provider>\n    </DemoContainer>', '<div className="relative h-[540px] w-full overflow-hidden rounded-lg border border-kumo-line bg-kumo-base">\n      <Sidebar.Provider contained mobileBreakpoint={9999} className="h-full">\n        <Sidebar>\n          <Sidebar.Header>\n            <BrandLogo />\n          </Sidebar.Header>\n          <Sidebar.Content>\n            <Sidebar.Group>\n              <Sidebar.GroupLabel>Overview</Sidebar.GroupLabel>\n              <Sidebar.Menu>\n                <Sidebar.MenuButton icon={HouseIcon} active>\n                  Home\n                </Sidebar.MenuButton>\n                <Sidebar.MenuButton icon={ChartBarIcon}>\n                  Analytics\n                </Sidebar.MenuButton>\n                <Sidebar.MenuButton icon={GlobeIcon}>\n                  Domains\n                </Sidebar.MenuButton>\n              </Sidebar.Menu>\n            </Sidebar.Group>\n\n            <Sidebar.Group>\n              <Sidebar.GroupLabel>Build</Sidebar.GroupLabel>\n              <Sidebar.Menu>\n                <Sidebar.MenuButton icon={CodeIcon}>Compute</Sidebar.MenuButton>\n                <Sidebar.MenuButton icon={DatabaseIcon}>\n                  Storage\n                </Sidebar.MenuButton>\n              </Sidebar.Menu>\n            </Sidebar.Group>\n          </Sidebar.Content>\n          <DemoSidebarFooter>\n            <Sidebar.Trigger />\n          </DemoSidebarFooter>\n        </Sidebar>\n        <DemoMain>\n          <MobileToggleButton />\n          <p>Click the button to open the mobile sidebar</p>\n          <p className="text-sm text-kumo-subtle">\n            Press Escape or click the backdrop to close\n          </p>\n        </DemoMain>\n      </Sidebar.Provider>\n    </div>', '<div className="flex flex-col gap-3">\n      {/* Width control \u2014 stands in for resizing a real phone viewport. */}\n      <label className="flex items-center gap-3 text-sm text-kumo-subtle">\n        <span className="shrink-0">Viewport</span>\n        <input\n          type="range"\n          min={280}\n          max={720}\n          value={width}\n          onChange={(e) => setWidth(Number(e.target.value))}\n          className="flex-1 cursor-pointer"\n        />\n        <span className="w-14 shrink-0 text-right tabular-nums">{width}px</span>\n      </label>\n\n      <div\n        className="relative h-[540px] overflow-hidden rounded-lg border border-kumo-line bg-kumo-base"\n        style={{ width }}\n      >\n        <Sidebar.Provider contained mobileBreakpoint={9999} className="h-full">\n          <Sidebar fullScreenOnMobile>\n            {/* Single row: avatar, then the trail takes the rest of the width.\n                Mirrors the product header \u2014 account mark, then breadcrumbs. */}\n            <Sidebar.Header className="gap-2 px-3.5">\n              <CompactAccountSwitcher />\n              <div className="min-w-0 flex-1">\n                <Breadcrumbs size="sm">\n                  {trail.map((label) => (\n                    <Fragment key={label}>\n                      <Breadcrumbs.Link href="#">{label}</Breadcrumbs.Link>\n                      <Breadcrumbs.Separator />\n                    </Fragment>\n                  ))}\n                  <Breadcrumbs.Current>{current}</Breadcrumbs.Current>\n                </Breadcrumbs>\n              </div>\n              <Sidebar.Close />\n            </Sidebar.Header>\n            <Sidebar.Content>\n              <div className="pt-1 pb-2">\n                <QuickSearch />\n              </div>\n              <NavTree selected={selected} onSelect={setSelected} />\n            </Sidebar.Content>\n          </Sidebar>\n\n          <div className="flex min-w-0 flex-1 flex-col">\n            <header className="flex h-12 shrink-0 items-center gap-2 border-b border-kumo-line px-3">\n              <Sidebar.Trigger />\n              <div className="min-w-0 flex-1">\n                <Breadcrumbs size="sm">\n                  {trail.map((label) => (\n                    <Fragment key={label}>\n                      <Breadcrumbs.Link href="#">{label}</Breadcrumbs.Link>\n                      <Breadcrumbs.Separator />\n                    </Fragment>\n                  ))}\n                  <Breadcrumbs.Current>{current}</Breadcrumbs.Current>\n                </Breadcrumbs>\n              </div>\n            </header>\n            <DemoMain>\n              <p className="text-kumo-default">{current}</p>\n              <p className="text-sm text-kumo-subtle">\n                Drill into the nav \u2014 the trail is derived from the tree, so it\n                always matches where you are.\n              </p>\n            </DemoMain>\n          </div>\n        </Sidebar.Provider>\n      </div>\n    </div>'], colors: ["bg-kumo-brand", "bg-kumo-hairline", "bg-kumo-line", "bg-kumo-recessed", "border-kumo-line", "ring-kumo-brand", "text-kumo-default", "text-kumo-strong", "text-kumo-subtle"], subComponents: { Provider: { name: "Provider", description: "Provider sub-component", props: { defaultOpen: { type: "boolean", optional: true, description: "Initial open state when uncontrolled." }, open: { type: "boolean", optional: true, description: "Controlled open state." }, variant: { type: "SidebarVariant", optional: true, description: "Sidebar layout variant." }, side: { type: "SidebarSide", optional: true, description: "Which side the sidebar is on." }, collapsible: { type: '"icon" | "offcanvas" | "none"', optional: true }, resizable: { type: "boolean", optional: true, description: "Enable drag-to-resize on the sidebar edge." }, defaultWidth: { type: "number", optional: true, description: "Initial width in pixels when resizable." }, minWidth: { type: "number", optional: true, description: "Minimum width in pixels when resizing." }, maxWidth: { type: "number", optional: true, description: "Maximum width in pixels when resizing." }, contained: { type: "boolean", optional: true, description: "When true, the collapsed sidebar uses absolute positioning instead of fixed, keeping it scoped inside a bounded parent. Useful for demos and embedded sidebars." }, peekable: { type: "boolean", optional: true, description: 'When true, hovering or focusing the collapsed sidebar temporarily expands it. The `state` will be `"peeking"` during the peek. Moving away collapses it back.' }, animationDuration: { type: "number", optional: true, description: "Duration of sidebar expand/collapse animation in milliseconds." }, mobileBreakpoint: { type: "number", optional: true, description: "Viewport width (in px) below which the sidebar renders as a mobile dialog sheet instead of the desktop aside rail." }, children: { type: "ReactNode", required: true, description: "Content \u2014 typically `<Sidebar>` + main content." }, className: { type: "string", optional: true, description: "Additional CSS classes for the wrapper div." } } }, Header: { name: "Header", description: "Header sub-component", props: { itemId: { type: "string", optional: true, description: "Anchor id for `useSidebar().scrollToItem(id)`." } } }, Content: { name: "Content", description: "Content sub-component", props: { itemId: { type: "string", optional: true, description: "Anchor id for `useSidebar().scrollToItem(id)`." } } }, Footer: { name: "Footer", description: "Footer sub-component", props: { itemId: { type: "string", optional: true, description: "Anchor id for `useSidebar().scrollToItem(id)`." } } }, Loading: { name: "Loading", description: "Loading sub-component", props: { itemId: { type: "string", optional: true, description: "Anchor id for `useSidebar().scrollToItem(id)`." } } }, Group: { name: "Group", description: "Group sub-component", props: { itemId: { type: "string", optional: true, description: "Anchor id for `useSidebar().scrollToItem(id)`." } } }, GroupLabel: { name: "GroupLabel", description: "GroupLabel sub-component", props: { itemId: { type: "string", optional: true, description: "Anchor id for `useSidebar().scrollToItem(id)`." } } }, Menu: { name: "Menu", description: "Menu sub-component", props: { itemId: { type: "string", optional: true, description: "Anchor id for `useSidebar().scrollToItem(id)`." } } }, MenuItem: { name: "MenuItem", description: "MenuItem sub-component", props: { itemId: { type: "string", optional: true, description: "Anchor id for `useSidebar().scrollToItem(id)`." } } }, MenuButton: { name: "MenuButton", description: "MenuButton sub-component", props: { icon: { type: "React.ComponentType<{ className?: string }> | React.ReactNode", optional: true }, active: { type: "boolean", optional: true }, size: { type: "SidebarMenuButtonSize", optional: true, description: 'Button size. - `"base"` \u2014 Standard nav item - `"sm"` \u2014 Compact nav item' }, href: { type: "string", optional: true }, target: { type: "React.HTMLAttributeAnchorTarget", optional: true, description: "Link target \u2014 only meaningful when `href` is provided." }, tooltip: { type: "string", optional: true }, itemId: { type: "string", optional: true, description: "Anchor id for `useSidebar().scrollToItem(id)`." }, className: { type: "string", optional: true }, children: { type: "ReactNode", optional: true } } }, MenuBadge: { name: "MenuBadge", description: "MenuBadge sub-component", props: { active: { type: "boolean", optional: true, description: "Marks this sub-item as currently active/selected." }, href: { type: "string", optional: true, description: "Navigation URL. When set, renders as a link via LinkProvider." }, target: { type: "React.HTMLAttributeAnchorTarget", optional: true, description: "Link target \u2014 only meaningful when `href` is provided." } } }, MenuSub: { name: "MenuSub", description: "MenuSub sub-component", props: { active: { type: "boolean", optional: true, description: "Marks this sub-item as currently active/selected." }, href: { type: "string", optional: true, description: "Navigation URL. When set, renders as a link via LinkProvider." }, target: { type: "React.HTMLAttributeAnchorTarget", optional: true, description: "Link target \u2014 only meaningful when `href` is provided." } } }, MenuSubItem: { name: "MenuSubItem", description: "MenuSubItem sub-component", props: { active: { type: "boolean", optional: true, description: "Marks this sub-item as currently active/selected." }, href: { type: "string", optional: true, description: "Navigation URL. When set, renders as a link via LinkProvider." }, target: { type: "React.HTMLAttributeAnchorTarget", optional: true, description: "Link target \u2014 only meaningful when `href` is provided." } } }, MenuSubButton: { name: "MenuSubButton", description: "MenuSubButton sub-component", props: { active: { type: "boolean", optional: true, description: "Marks this sub-item as currently active/selected." }, href: { type: "string", optional: true, description: "Navigation URL. When set, renders as a link via LinkProvider." }, target: { type: "React.HTMLAttributeAnchorTarget", optional: true, description: "Link target \u2014 only meaningful when `href` is provided." } } }, Separator: { name: "Separator", description: "Separator sub-component", props: { defaultOpen: { type: "boolean", optional: true, description: "Initial open state (uncontrolled)." }, open: { type: "boolean", optional: true, description: "Controlled open state." }, autoScrollOnOpen: { type: "boolean", optional: true, description: "After the section opens, scroll the sidebar vertically so its content is visible. Only the sidebar's own scroll area moves. Sections that are already open when they mount, or when the sidebar expands, don't scroll." } } }, Trigger: { name: "Trigger", description: "Trigger sub-component", props: { defaultOpen: { type: "boolean", optional: true, description: "Initial open state (uncontrolled)." }, open: { type: "boolean", optional: true, description: "Controlled open state." }, autoScrollOnOpen: { type: "boolean", optional: true, description: "After the section opens, scroll the sidebar vertically so its content is visible. Only the sidebar's own scroll area moves. Sections that are already open when they mount, or when the sidebar expands, don't scroll." } } }, Close: { name: "Close", description: "Close sub-component", props: { defaultOpen: { type: "boolean", optional: true, description: "Initial open state (uncontrolled)." }, open: { type: "boolean", optional: true, description: "Controlled open state." }, autoScrollOnOpen: { type: "boolean", optional: true, description: "After the section opens, scroll the sidebar vertically so its content is visible. Only the sidebar's own scroll area moves. Sections that are already open when they mount, or when the sidebar expands, don't scroll." } } }, Rail: { name: "Rail", description: "Rail sub-component", props: { defaultOpen: { type: "boolean", optional: true, description: "Initial open state (uncontrolled)." }, open: { type: "boolean", optional: true, description: "Controlled open state." }, autoScrollOnOpen: { type: "boolean", optional: true, description: "After the section opens, scroll the sidebar vertically so its content is visible. Only the sidebar's own scroll area moves. Sections that are already open when they mount, or when the sidebar expands, don't scroll." } } }, ResizeHandle: { name: "ResizeHandle", description: "ResizeHandle sub-component", props: { defaultOpen: { type: "boolean", optional: true, description: "Initial open state (uncontrolled)." }, open: { type: "boolean", optional: true, description: "Controlled open state." }, autoScrollOnOpen: { type: "boolean", optional: true, description: "After the section opens, scroll the sidebar vertically so its content is visible. Only the sidebar's own scroll area moves. Sections that are already open when they mount, or when the sidebar expands, don't scroll." } } }, MenuChevron: { name: "MenuChevron", description: "MenuChevron sub-component", props: { className: { type: "string", optional: true } } }, Collapsible: { name: "Collapsible", description: "Collapsible sub-component", props: { defaultOpen: { type: "boolean", optional: true, description: "Initial open state (uncontrolled)." }, open: { type: "boolean", optional: true, description: "Controlled open state." }, autoScrollOnOpen: { type: "boolean", optional: true, description: "After the section opens, scroll the sidebar vertically so its content is visible. Only the sidebar's own scroll area moves. Sections that are already open when they mount, or when the sidebar expands, don't scroll." } } }, CollapsibleTrigger: { name: "CollapsibleTrigger", description: "CollapsibleTrigger sub-component", props: { render: { type: "React.ReactElement", required: true, description: "Element to render as the trigger. Gets aria-expanded, aria-controls, and onClick merged." } } }, CollapsibleContent: { name: "CollapsibleContent", description: "CollapsibleContent sub-component", props: { activeKey: { type: "string", required: true, description: "Key of the currently active view. Must match a child `SlidingView` value." }, direction: { type: '"left" | "right"', optional: true, description: 'Slide direction for the transition. - `"left"`: new view slides in from the right - `"right"`: new view slides in from the left' } } }, SlidingViews: { name: "SlidingViews", description: "SlidingViews sub-component", props: { activeKey: { type: "string", required: true, description: "Key of the currently active view. Must match a child `SlidingView` value." }, direction: { type: '"left" | "right"', optional: true, description: 'Slide direction for the transition. - `"left"`: new view slides in from the right - `"right"`: new view slides in from the left' } } }, SlidingView: { name: "SlidingView", description: "SlidingView sub-component", props: { value: { type: "string", required: true, description: "Unique key matching this view. Must correspond to `activeKey` on `SlidingViews`." } } } }, styling: { width: { expanded: "16.25rem", icon: "57px" }, mobile: { breakpoint: 768 } } }, Slider: { name: "Slider", type: "component", description: "Slider component", importPath: "@cloudflare/kumo", category: "Input", props: { size: { type: "enum", values: ["sm", "base"], default: "base", descriptions: { sm: "Compact slider for dense layouts", base: "Default slider size" }, classes: { sm: "h-6 rounded-md", base: "h-8 rounded-lg" } }, label: { type: "ReactNode", optional: true, description: "Label displayed above the slider track." }, getAriaLabel: { type: "(index: number) => string", optional: true, description: "Accessible name for each thumb. Use it when there is no visible `label`, or to tell the thumbs of a range slider apart." }, value: { type: "number | readonly number[]", description: "Controlled value. Pass an array to render one thumb per value (a range)." }, defaultValue: { type: "number | readonly number[]", description: "Uncontrolled initial value. Pass an array to render one thumb per value (a range)." }, onValueChange: { type: "(value: number | readonly number[], eventDetails: SliderRoot.ChangeEventDetails) => void", description: "Called when the value changes while dragging or from the keyboard" }, min: { type: "number", description: "Minimum value of the slider (default: 0)" }, max: { type: "number", description: "Maximum value of the slider (default: 100)" }, step: { type: "number", description: "Amount the value changes per step (default: 1)" }, format: { type: "Intl.NumberFormatOptions", description: "Formats the value badges, range labels, and the value announced to assistive technology" }, disabled: { type: "boolean", description: "Whether the slider is disabled" } }, examples: ['<Slider label="Volume" defaultValue={40} className="w-72" />', '<Slider\n      label="Price range"\n      defaultValue={[25, 75]}\n      getAriaLabel={(index) =>\n        index === 0 ? "Minimum price" : "Maximum price"\n      }\n      className="w-72"\n    />', '<Slider label="Match count" defaultValue={2} max={5} className="w-72" />', '<Slider\n      label="Sampling rate"\n      defaultValue={0.25}\n      min={0}\n      max={1}\n      step={0.05}\n      format={{ style: "percent" }}\n      className="w-72"\n    />', '<div className="flex w-72 flex-col gap-6">\n      <Slider label="Small" size="sm" defaultValue={30} />\n      <Slider label="Base" defaultValue={30} />\n    </div>', '<div className="flex w-72 flex-col gap-3">\n      <Slider\n        label="Brightness"\n        value={value}\n        onValueChange={(next) => setValue(next)}\n      />\n      <p className="text-sm text-kumo-subtle">Brightness: {value}%</p>\n    </div>', '<Slider label="Locked" defaultValue={70} disabled className="w-72" />'], colors: ["bg-kumo-contrast", "bg-kumo-fill", "bg-kumo-overlay", "bg-kumo-recessed", "ring-kumo-focus", "ring-kumo-line", "text-kumo-default", "text-kumo-inverse", "text-kumo-subtle"] }, Surface: { name: "Surface", type: "component", description: "Surface component", importPath: "@cloudflare/kumo", category: "Layout", props: { as: { type: "React.ElementType", optional: true }, render: { type: "ReactNode", optional: true, description: "Allows you to replace the component's HTML element with a different tag, or compose it with another component.\n\nAccepts a `ReactElement` or a function that returns the element to render." }, children: { type: "ReactNode", optional: true }, className: { type: "string", optional: true }, id: { type: "string", optional: true }, lang: { type: "string", optional: true }, title: { type: "string", optional: true } }, examples: [], colors: [] }, Switch: { name: "Switch", type: "component", description: "Switch component", importPath: "@cloudflare/kumo", category: "Input", props: { variant: { type: "enum", optional: true, description: 'Visual variant: "default" (pill, brand color) or "neutral" (squircle, monochrome)', values: ["default", "neutral"], descriptions: { default: "Default switch with squircle shape and brand blue color", neutral: "Monochrome switch with squircle shape for subtle toggles" }, default: "default" }, label: { type: "ReactNode", optional: true, description: "Label content for the switch (Field wrapper is built-in) - can be a string or any React node. Optional when used standalone for visual-only purposes." }, labelTooltip: { type: "ReactNode", optional: true, description: "Tooltip content to display next to the label via an info icon" }, required: { type: "boolean", optional: true, description: 'Whether the switch must be on before the form submits. When explicitly false, shows "(optional)" text after the label.' }, controlFirst: { type: "boolean", optional: true, description: "When true (default), switch appears before label. When false, label appears before switch." }, size: { type: "enum", optional: true, values: ["sm", "base", "lg"], descriptions: { sm: "Small switch for compact UIs", base: "Default switch size", lg: "Large switch for prominent toggles" }, classes: { sm: "h-5.5 w-8.5", base: "h-6.5 w-10.5", lg: "h-7.5 w-12.5" }, default: "base" }, checked: { type: "boolean", optional: true }, disabled: { type: "boolean", optional: true }, transitioning: { type: "boolean", optional: true }, inputRef: { type: "React.Ref<HTMLInputElement>", optional: true, description: "A ref to access the hidden `<input>` element." }, name: { type: "string", optional: true, description: "Identifies the field when a form is submitted." }, readOnly: { type: "boolean", optional: true, description: "Whether the user should be unable to activate or deactivate the switch." }, uncheckedValue: { type: "string", optional: true, description: "The value submitted with the form when the switch is off. By default, unchecked switches do not submit any value, matching native checkbox behavior." }, value: { type: "string", optional: true, description: 'The value submitted with the form when the switch is on. By default, switch submits the "on" value, matching native checkbox behavior.' }, type: { type: "enum", optional: true, values: ["submit", "reset", "button"] }, className: { type: "string", optional: true }, id: { type: "string", optional: true }, lang: { type: "string", optional: true }, title: { type: "string", optional: true }, onClick: { type: "(event: React.MouseEvent) => void", required: true, description: "Callback when switch is clicked" } }, examples: ['<Switch label="Switch" checked={checked} onCheckedChange={setChecked} />', '<Switch label="Switch" checked={false} onCheckedChange={() => {}} />', '<Switch label="Switch" checked={true} onCheckedChange={() => {}} />', '<Switch label="Disabled" checked={false} disabled />', '<Switch\n      label="Neutral switch"\n      variant="neutral"\n      checked={checked}\n      onCheckedChange={setChecked}\n    />', '<div className="flex flex-col gap-4">\n      <Switch\n        label="Neutral off"\n        variant="neutral"\n        checked={false}\n        onCheckedChange={() => {}}\n      />\n      <Switch\n        label="Neutral on"\n        variant="neutral"\n        checked={true}\n        onCheckedChange={() => {}}\n      />\n      <Switch\n        label="Neutral disabled"\n        variant="neutral"\n        checked={false}\n        disabled\n      />\n    </div>', '<div className="grid grid-cols-2 gap-x-8 gap-y-4">\n      <Switch label="Default off" checked={false} onCheckedChange={() => {}} />\n      <Switch label="Default on" checked={true} onCheckedChange={() => {}} />\n      <Switch\n        label="Neutral off"\n        variant="neutral"\n        checked={false}\n        onCheckedChange={() => {}}\n      />\n      <Switch\n        label="Neutral on"\n        variant="neutral"\n        checked={true}\n        onCheckedChange={() => {}}\n      />\n    </div>', '<Switch\n      id="my-custom-switch"\n      label="Custom ID"\n      checked={checked}\n      onCheckedChange={setChecked}\n    />', '<Switch.Group legend="Notification settings">\n      <Switch.Item label="Email notifications" />\n      <Switch.Item label="SMS notifications" />\n      <Switch.Item label="Push notifications" />\n    </Switch.Group>', '<Switch.Group>\n      <Switch.Legend className="sr-only">Notification settings</Switch.Legend>\n      <Switch.Item label="Email notifications" />\n      <Switch.Item label="SMS notifications" />\n      <Switch.Item label="Push notifications" />\n    </Switch.Group>', '<Switch.Group>\n      <Switch.Legend className="text-sm font-normal text-kumo-subtle">\n        Notification settings\n      </Switch.Legend>\n      <Switch.Item label="Email notifications" />\n      <Switch.Item label="SMS notifications" />\n      <Switch.Item label="Push notifications" />\n    </Switch.Group>', '<div className="flex flex-col gap-4">\n      <Switch\n        label="Small"\n        size="sm"\n        checked={true}\n        onCheckedChange={() => {}}\n      />\n      <Switch\n        label="Base (default)"\n        size="base"\n        checked={true}\n        onCheckedChange={() => {}}\n      />\n      <Switch\n        label="Large"\n        size="lg"\n        checked={true}\n        onCheckedChange={() => {}}\n      />\n    </div>'], colors: ["bg-kumo-base", "ring-kumo-brand", "ring-kumo-focus", "ring-kumo-hairline", "text-kumo-danger", "text-kumo-default", "text-kumo-subtle"], subComponents: { Item: { name: "Item", description: "Item sub-component", props: {} }, Group: { name: "Group", description: "Group sub-component", props: { legend: { type: "string", optional: true, description: "Legend text for the group. For more control over legend styling, omit this prop and use `<Switch.Legend>` as a child instead." }, children: { type: "ReactNode", required: true, description: "Child Switch.Item components (and optionally a Switch.Legend)" }, error: { type: "string", optional: true, description: "Error message for the group (only appears in groups, not single switches)" }, description: { type: "ReactNode", optional: true, description: "Helper text for the group" }, disabled: { type: "boolean", optional: true, description: "Whether all switches in the group are disabled" }, controlFirst: { type: "boolean", optional: true, description: "When true (default), switch appears before label. When false, label appears before switch." }, className: { type: "string", optional: true, description: "Additional CSS classes" } } }, Legend: { name: "Legend", description: "Legend sub-component", props: { children: { type: "ReactNode", required: true, description: "Legend content" }, className: { type: "string", optional: true, description: 'Additional CSS classes (e.g. "sr-only" to visually hide the legend)' } } } } }, Table: { name: "Table", type: "component", description: "Table \u2014 semantic HTML table with styled rows, cells, and selection support.", importPath: "@cloudflare/kumo", category: "Display", props: { layout: { type: "enum", values: ["auto", "fixed"], default: "auto", descriptions: { auto: "Auto table layout - columns resize based on content", fixed: "Fixed table layout - columns have equal width, controlled via colgroup" }, classes: { fixed: "table-fixed" } }, variant: { type: "enum", values: ["default", "selected"], default: "default", descriptions: { default: "Default row variant", selected: "Selected row variant" }, classes: { default: "even:bg-kumo-elevated [--kumo-table-row-bg:var(--color-kumo-base)] even:[--kumo-table-row-bg:var(--color-kumo-elevated)]", selected: "bg-kumo-tint [--kumo-table-row-bg:var(--color-kumo-tint)]" } }, sticky: { type: "enum", values: ["left", "right"], descriptions: { left: "Pin column to the left edge of the scroll container", right: "Pin column to the right edge of the scroll container" }, classes: { left: "sticky left-0", right: "sticky right-0" } }, className: { type: "string", description: "Additional CSS classes" }, children: { type: "ReactNode", description: "Child elements" } }, examples: ['<LayerCard className="p-0">\n      <Table>\n        <Table.Header>\n          <Table.Row>\n            <Table.Head>Subject</Table.Head>\n            <Table.Head>From</Table.Head>\n            <Table.Head>Date</Table.Head>\n          </Table.Row>\n        </Table.Header>\n        <Table.Body>\n          {emailData.slice(0, 3).map((row) => (\n            <Table.Row key={row.id}>\n              <Table.Cell>{row.subject}</Table.Cell>\n              <Table.Cell>{row.from}</Table.Cell>\n              <Table.Cell>{row.date}</Table.Cell>\n            </Table.Row>\n          ))}\n        </Table.Body>\n      </Table>\n    </LayerCard>', '<LayerCard className="p-0">\n      <Table>\n        <Table.Header>\n          <Table.Row>\n            <Table.CheckHead\n              checked={selectedIds.size === rows.length}\n              indeterminate={\n                selectedIds.size > 0 && selectedIds.size < rows.length\n              }\n              onCheckedChange={toggleAll}\n              aria-label="Select all rows"\n            />\n            <Table.Head>Subject</Table.Head>\n            <Table.Head>From</Table.Head>\n            <Table.Head>Date</Table.Head>\n          </Table.Row>\n        </Table.Header>\n        <Table.Body>\n          {rows.map((row) => (\n            <Table.Row key={row.id}>\n              <Table.CheckCell\n                checked={selectedIds.has(row.id)}\n                onCheckedChange={() => toggleRow(row.id)}\n                aria-label={`Select ${row.subject}`}\n              />\n              <Table.Cell>{row.subject}</Table.Cell>\n              <Table.Cell>{row.from}</Table.Cell>\n              <Table.Cell>{row.date}</Table.Cell>\n            </Table.Row>\n          ))}\n        </Table.Body>\n      </Table>\n    </LayerCard>', '<LayerCard className="p-0">\n      <Table>\n        <Table.Header variant="compact">\n          <Table.Row>\n            <Table.Head>Subject</Table.Head>\n            <Table.Head>From</Table.Head>\n            <Table.Head>Date</Table.Head>\n          </Table.Row>\n        </Table.Header>\n        <Table.Body>\n          {emailData.slice(0, 3).map((row) => (\n            <Table.Row key={row.id}>\n              <Table.Cell>{row.subject}</Table.Cell>\n              <Table.Cell>{row.from}</Table.Cell>\n              <Table.Cell>{row.date}</Table.Cell>\n            </Table.Row>\n          ))}\n        </Table.Body>\n      </Table>\n    </LayerCard>', '<LayerCard className="p-0">\n      <Table>\n        <Table.Header>\n          <Table.Row>\n            <Table.CheckHead\n              checked={selectedIds.size === rows.length}\n              indeterminate={\n                selectedIds.size > 0 && selectedIds.size < rows.length\n              }\n              onCheckedChange={toggleAll}\n              aria-label="Select all rows"\n            />\n            <Table.Head>Subject</Table.Head>\n            <Table.Head>From</Table.Head>\n            <Table.Head>Date</Table.Head>\n          </Table.Row>\n        </Table.Header>\n        <Table.Body>\n          {rows.map((row) => (\n            <Table.Row\n              key={row.id}\n              variant={selectedIds.has(row.id) ? "selected" : "default"}\n            >\n              <Table.CheckCell\n                checked={selectedIds.has(row.id)}\n                onCheckedChange={() => toggleRow(row.id)}\n                aria-label={`Select ${row.subject}`}\n              />\n              <Table.Cell>{row.subject}</Table.Cell>\n              <Table.Cell>{row.from}</Table.Cell>\n              <Table.Cell>{row.date}</Table.Cell>\n            </Table.Row>\n          ))}\n        </Table.Body>\n      </Table>\n    </LayerCard>', '<LayerCard className="p-0">\n      <Table layout="fixed">\n        <colgroup>\n          <col />\n          <col className="w-[150px]" />\n          <col className="w-[150px]" />\n        </colgroup>\n        <Table.Header>\n          <Table.Row>\n            <Table.Head>Subject</Table.Head>\n            <Table.Head>From</Table.Head>\n            <Table.Head>Date</Table.Head>\n          </Table.Row>\n        </Table.Header>\n        <Table.Body>\n          {emailData.map((row) => (\n            <Table.Row key={row.id}>\n              <Table.Cell>{row.subject}</Table.Cell>\n              <Table.Cell>{row.from}</Table.Cell>\n              <Table.Cell>{row.date}</Table.Cell>\n            </Table.Row>\n          ))}\n        </Table.Body>\n      </Table>\n    </LayerCard>', '<LayerCard className="w-full max-w-md overflow-x-auto p-0">\n      <Table>\n        <Table.Header variant="compact">\n          <Table.Row>\n            <Table.Head>Subject</Table.Head>\n            <Table.Head>From</Table.Head>\n            <Table.Head>Date</Table.Head>\n            <Table.Head>Tags</Table.Head>\n            <Table.Head sticky="right">\n              <span className="sr-only">Actions</span>\n            </Table.Head>\n          </Table.Row>\n        </Table.Header>\n        <Table.Body>\n          {emailData.map((row) => (\n            <Table.Row key={row.id}>\n              <Table.Cell className="whitespace-nowrap">\n                {row.subject}\n              </Table.Cell>\n              <Table.Cell className="whitespace-nowrap">{row.from}</Table.Cell>\n              <Table.Cell className="whitespace-nowrap">{row.date}</Table.Cell>\n              <Table.Cell className="whitespace-nowrap">\n                {row.tags ? (\n                  <div className="inline-flex gap-1">\n                    {row.tags.map((tag) => (\n                      <Badge key={tag}>{tag}</Badge>\n                    ))}\n                  </div>\n                ) : (\n                  "\u2014"\n                )}\n              </Table.Cell>\n              <Table.Cell sticky="right" className="text-right">\n                <DropdownMenu>\n                  <DropdownMenu.Trigger\n                    render={\n                      <Button\n                        variant="ghost"\n                        size="sm"\n                        shape="square"\n                        aria-label="More options"\n                      >\n                        <DotsThree weight="bold" size={16} />\n                      </Button>\n                    }\n                  />\n                  <DropdownMenu.Content>\n                    <DropdownMenu.Item icon={Eye}>View</DropdownMenu.Item>\n                    <DropdownMenu.Item icon={PencilSimple}>\n                      Edit\n                    </DropdownMenu.Item>\n                    <DropdownMenu.Separator />\n                    <DropdownMenu.Item icon={Trash} variant="danger">\n                      Delete\n                    </DropdownMenu.Item>\n                  </DropdownMenu.Content>\n                </DropdownMenu>\n              </Table.Cell>\n            </Table.Row>\n          ))}\n        </Table.Body>\n      </Table>\n    </LayerCard>', '<LayerCard className="w-full max-w-md overflow-x-auto p-0">\n      <Table>\n        <Table.Header>\n          <Table.Row>\n            <Table.Head>Subject</Table.Head>\n            <Table.Head>From</Table.Head>\n            <Table.Head>Date</Table.Head>\n            <Table.Head>Tags</Table.Head>\n            <Table.Head sticky="right">\n              <span className="sr-only">Actions</span>\n            </Table.Head>\n          </Table.Row>\n        </Table.Header>\n        <Table.Body>\n          {emailData.map((row) => (\n            <Table.Row key={row.id}>\n              <Table.Cell className="whitespace-nowrap">\n                {row.subject}\n              </Table.Cell>\n              <Table.Cell className="whitespace-nowrap">{row.from}</Table.Cell>\n              <Table.Cell className="whitespace-nowrap">{row.date}</Table.Cell>\n              <Table.Cell className="whitespace-nowrap">\n                {row.tags ? (\n                  <div className="inline-flex gap-1">\n                    {row.tags.map((tag) => (\n                      <Badge key={tag}>{tag}</Badge>\n                    ))}\n                  </div>\n                ) : (\n                  "\u2014"\n                )}\n              </Table.Cell>\n              <Table.Cell sticky="right" className="text-right">\n                <DropdownMenu>\n                  <DropdownMenu.Trigger\n                    render={\n                      <Button\n                        variant="ghost"\n                        size="sm"\n                        shape="square"\n                        aria-label="More options"\n                      >\n                        <DotsThree weight="bold" size={16} />\n                      </Button>\n                    }\n                  />\n                  <DropdownMenu.Content>\n                    <DropdownMenu.Item icon={Eye}>View</DropdownMenu.Item>\n                    <DropdownMenu.Item icon={PencilSimple}>\n                      Edit\n                    </DropdownMenu.Item>\n                    <DropdownMenu.Separator />\n                    <DropdownMenu.Item icon={Trash} variant="danger">\n                      Delete\n                    </DropdownMenu.Item>\n                  </DropdownMenu.Content>\n                </DropdownMenu>\n              </Table.Cell>\n            </Table.Row>\n          ))}\n        </Table.Body>\n      </Table>\n    </LayerCard>', '<LayerCard className="w-full overflow-x-auto p-0">\n      <Table layout="fixed">\n        <colgroup>\n          <col />{" "}\n          {/* Checkbox column - width handled by Table.CheckHead/CheckCell */}\n          <col />\n          <col style={{ width: "150px" }} />\n          <col style={{ width: "120px" }} />\n          <col style={{ width: "50px" }} />\n        </colgroup>\n        <Table.Header>\n          <Table.Row>\n            <Table.CheckHead\n              checked={selectedIds.size === emailData.length}\n              indeterminate={\n                selectedIds.size > 0 && selectedIds.size < emailData.length\n              }\n              onCheckedChange={toggleAll}\n              aria-label="Select all rows"\n            />\n            <Table.Head>Subject</Table.Head>\n            <Table.Head>From</Table.Head>\n            <Table.Head>Date</Table.Head>\n            <Table.Head></Table.Head>\n          </Table.Row>\n        </Table.Header>\n        <Table.Body>\n          {emailData.map((row) => (\n            <Table.Row\n              key={row.id}\n              variant={selectedIds.has(row.id) ? "selected" : "default"}\n            >\n              <Table.CheckCell\n                checked={selectedIds.has(row.id)}\n                onCheckedChange={() => toggleRow(row.id)}\n                aria-label={`Select ${row.subject}`}\n              />\n              <Table.Cell>\n                <div className="flex items-center gap-2">\n                  <EnvelopeSimple size={16} />\n                  <span className="truncate">{row.subject}</span>\n                  {row.tags && (\n                    <div className="ml-2 inline-flex gap-1">\n                      {row.tags.map((tag) => (\n                        <Badge key={tag}>{tag}</Badge>\n                      ))}\n                    </div>\n                  )}\n                </div>\n              </Table.Cell>\n              <Table.Cell>\n                <span className="truncate">{row.from}</span>\n              </Table.Cell>\n              <Table.Cell>\n                <span className="truncate">{row.date}</span>\n              </Table.Cell>\n              <Table.Cell className="text-right">\n                <DropdownMenu>\n                  <DropdownMenu.Trigger\n                    render={\n                      <Button\n                        variant="ghost"\n                        size="sm"\n                        shape="square"\n                        aria-label="More options"\n                      >\n                        <DotsThree weight="bold" size={16} />\n                      </Button>\n                    }\n                  />\n                  <DropdownMenu.Content>\n                    <DropdownMenu.Item icon={Eye}>View</DropdownMenu.Item>\n                    <DropdownMenu.Item icon={PencilSimple}>\n                      Edit\n                    </DropdownMenu.Item>\n                    <DropdownMenu.Separator />\n                    <DropdownMenu.Item icon={Trash} variant="danger">\n                      Delete\n                    </DropdownMenu.Item>\n                  </DropdownMenu.Content>\n                </DropdownMenu>\n              </Table.Cell>\n            </Table.Row>\n          ))}\n        </Table.Body>\n      </Table>\n    </LayerCard>'], colors: ["bg-kumo-base", "bg-kumo-elevated", "bg-kumo-hairline", "bg-kumo-tint", "border-kumo-fill", "ring-kumo-brand", "text-kumo-default", "text-kumo-strong"], subComponents: { Header: { name: "Header", description: "Header sub-component", props: {} }, Head: { name: "Head", description: "Head sub-component", props: {} }, Row: { name: "Row", description: "Row sub-component", props: {} }, Body: { name: "Body", description: "Body sub-component", props: {} }, Cell: { name: "Cell", description: "Cell sub-component", props: {} }, CheckCell: { name: "CheckCell", description: "CheckCell sub-component", props: {} }, CheckHead: { name: "CheckHead", description: "CheckHead sub-component", props: {} }, Footer: { name: "Footer", description: "Footer sub-component", props: {} }, ResizeHandle: { name: "ResizeHandle", description: "ResizeHandle sub-component", props: {} } } }, TableOfContents: { name: "TableOfContents", type: "component", description: "TableOfContents \u2014 presentational compound component for section navigation.", importPath: "@cloudflare/kumo", category: "Navigation", props: { children: { type: "ReactNode", optional: true }, className: { type: "string", optional: true }, id: { type: "string", optional: true }, lang: { type: "string", optional: true }, title: { type: "string", optional: true } }, examples: ['<DemoWrapper>\n      <TableOfContents>\n        <TableOfContents.Title>On this page</TableOfContents.Title>\n        <TableOfContents.List>\n          {headings.map((heading) => (\n            <TableOfContents.Item\n              key={heading.text}\n              active={heading.text === "Usage"}\n              className="cursor-pointer"\n            >\n              {heading.text}\n            </TableOfContents.Item>\n          ))}\n        </TableOfContents.List>\n      </TableOfContents>\n    </DemoWrapper>', '<DemoWrapper>\n      <TableOfContents>\n        <TableOfContents.Title>On this page</TableOfContents.Title>\n        <TableOfContents.List>\n          {headings.map((heading) => (\n            <TableOfContents.Item\n              key={heading.text}\n              active={heading.text === active}\n              onClick={() => setActive(heading.text)}\n              className="cursor-pointer"\n            >\n              {heading.text}\n            </TableOfContents.Item>\n          ))}\n        </TableOfContents.List>\n      </TableOfContents>\n    </DemoWrapper>', '<DemoWrapper>\n      <TableOfContents>\n        <TableOfContents.Title>On this page</TableOfContents.Title>\n        <TableOfContents.List>\n          {headings.map((heading) => (\n            <TableOfContents.Item key={heading.text} className="cursor-pointer">\n              {heading.text}\n            </TableOfContents.Item>\n          ))}\n        </TableOfContents.List>\n      </TableOfContents>\n    </DemoWrapper>', '<DemoWrapper>\n      <TableOfContents>\n        <TableOfContents.Title>On this page</TableOfContents.Title>\n        <TableOfContents.List>\n          <TableOfContents.Item active className="cursor-pointer">\n            Overview\n          </TableOfContents.Item>\n          <TableOfContents.Group label="Examples" href="#examples-demo">\n            <TableOfContents.Item className="cursor-pointer">\n              Basic example\n            </TableOfContents.Item>\n            <TableOfContents.Item className="cursor-pointer">\n              Advanced example\n            </TableOfContents.Item>\n          </TableOfContents.Group>\n          <TableOfContents.Group label="Getting Started">\n            <TableOfContents.Item className="cursor-pointer">\n              Installation\n            </TableOfContents.Item>\n            <TableOfContents.Item className="cursor-pointer">\n              Configuration\n            </TableOfContents.Item>\n          </TableOfContents.Group>\n          <TableOfContents.Group label="API" href="#api-demo">\n            <TableOfContents.Item className="cursor-pointer">\n              Props\n            </TableOfContents.Item>\n            <TableOfContents.Item className="cursor-pointer">\n              Events\n            </TableOfContents.Item>\n          </TableOfContents.Group>\n        </TableOfContents.List>\n      </TableOfContents>\n    </DemoWrapper>', '<DemoWrapper>\n      <TableOfContents>\n        <TableOfContents.List>\n          {headings.slice(0, 3).map((heading) => (\n            <TableOfContents.Item\n              key={heading.text}\n              active={heading.text === "Introduction"}\n              className="cursor-pointer"\n            >\n              {heading.text}\n            </TableOfContents.Item>\n          ))}\n        </TableOfContents.List>\n      </TableOfContents>\n    </DemoWrapper>', '<div className="flex w-full max-w-xl gap-6">\n      <div className="min-w-40">\n        <TableOfContents>\n          <TableOfContents.Title>On this page</TableOfContents.Title>\n          <TableOfContents.List>\n            {scrollspySections.map((section) => (\n              <TableOfContents.Item\n                key={section.id}\n                render={<button type="button" />}\n                active={activeId === section.id}\n                onClick={() => {\n                  selectSection(section.id);\n                  root\n                    ?.querySelector(`#${section.id}`)\n                    ?.scrollIntoView({ behavior: "smooth", block: "start" });\n                }}\n              >\n                {section.title}\n              </TableOfContents.Item>\n            ))}\n          </TableOfContents.List>\n        </TableOfContents>\n      </div>\n      <div\n        ref={setRoot}\n        className="h-64 flex-1 overflow-y-auto rounded-lg border border-kumo-hairline p-4"\n      >\n        {scrollspySections.map((section) => (\n          <section key={section.id}>\n            <h4\n              id={section.id}\n              className="mb-2 scroll-mt-2 text-sm font-semibold"\n            >\n              {section.title}\n            </h4>\n            <p className="mb-6 text-sm text-kumo-subtle">\n              {Array.from(\n                { length: 6 },\n                () =>\n                  `Scrollable placeholder copy for the ${section.title} section. `,\n              ).join("")}\n            </p>\n          </section>\n        ))}\n        <div className="h-40" />\n      </div>\n    </div>', '<DemoWrapper>\n      <div className="space-y-3">\n        <TableOfContents>\n          <TableOfContents.List>\n            {["Introduction", "Installation", "Usage"].map((text) => (\n              <TableOfContents.Item\n                key={text}\n                render={<button type="button" />}\n                onClick={() => setClicked(text)}\n                active={text === "Introduction"}\n              >\n                {text}\n              </TableOfContents.Item>\n            ))}\n          </TableOfContents.List>\n        </TableOfContents>\n        {clicked && (\n          <p className="text-xs text-kumo-subtle">Clicked: {clicked}</p>\n        )}\n      </div>\n    </DemoWrapper>'], colors: ["border-kumo-brand", "border-kumo-hairline", "border-kumo-line", "text-kumo-default", "text-kumo-subtle"], subComponents: { Title: { name: "Title", description: "Title sub-component", props: {} }, List: { name: "List", description: "List sub-component", props: {} }, Item: { name: "Item", description: "Item sub-component", props: { active: { type: "boolean", optional: true, description: "Whether this item represents the currently active section." }, render: { type: "React.ReactElement", optional: true, description: "Custom element to render as the link. Use this to integrate with framework routers (e.g., Next.js `<Link>`, React Router `<NavLink>`). The element receives all anchor props including `href`, `className`, and `children`." } } }, Group: { name: "Group", description: "Group sub-component", props: { label: { type: "string", required: true, description: "Label displayed above the group's items." }, href: { type: "string", optional: true, description: "URL the group label links to. When provided, the label renders as a clickable link with item styling." }, active: { type: "boolean", optional: true, description: "Whether this group's label represents the currently active section. Only applies when `href` is provided." } } } } }, Tabs: { name: "Tabs", type: "component", description: "Tab navigation component with segmented or underline style. Built on Base UI Tabs with animated active indicator.", importPath: "@cloudflare/kumo", category: "Navigation", props: { tabs: { type: "TabsItem[]", optional: true, description: "Array of tab items to render." }, value: { type: "string", optional: true, description: "Controlled value. When set, component becomes controlled." }, selectedValue: { type: "string", optional: true, description: "Default selected value for uncontrolled mode. Ignored when `value` is set." }, activateOnFocus: { type: "boolean", optional: true, description: "When `true`, tabs are activated immediately upon receiving focus via arrow keys. When `false` (default), tabs receive focus but require Enter/Space to activate." }, className: { type: "string", optional: true, description: "Additional CSS classes for the root element." }, listClassName: { type: "string", optional: true, description: "Additional CSS classes for the tab list element." }, indicatorClassName: { type: "string", optional: true, description: "Additional CSS classes for the indicator element." }, labels: { type: "TabsLabels", optional: true, description: "Labels for internationalization of aria-labels. All labels have English defaults." }, variant: { type: "enum", optional: true, description: 'Tab style.\n- `"segmented"` \u2014 Pill-shaped indicator on a filled track\n- `"underline"` \u2014 Underline indicator below tab text', values: ["segmented", "underline"], default: "segmented" }, size: { type: "enum", optional: true, description: 'Tab size.\n- `"base"` \u2014 Default size (h-8 segmented, h-7.5 underline, text-base)\n- `"sm"` \u2014 Compact size (h-5.5 segmented, h-6.5 underline, text-xs)', values: ["base", "sm"], default: "base" }, onValueChange: { type: "(value: string) => void", description: "Callback when active tab changes" } }, examples: ['<div className="flex flex-col items-start gap-6">\n      <div>\n        <p className="mb-2 text-sm text-kumo-subtle">Segmented (default)</p>\n        <Tabs\n          variant="segmented"\n          tabs={[\n            { value: "tab1", label: "Tab 1" },\n            { value: "tab2", label: "Tab 2" },\n            { value: "tab3", label: "Tab 3" },\n          ]}\n          selectedValue="tab1"\n        />\n      </div>\n      <div>\n        <p className="mb-2 text-sm text-kumo-subtle">Underline</p>\n        <Tabs\n          variant="underline"\n          tabs={[\n            { value: "tab1", label: "Tab 1" },\n            { value: "tab2", label: "Tab 2" },\n            { value: "tab3", label: "Tab 3" },\n          ]}\n          selectedValue="tab1"\n        />\n      </div>\n    </div>', '<Tabs\n      variant="segmented"\n      tabs={[\n        { value: "tab1", label: "Tab 1" },\n        { value: "tab2", label: "Tab 2" },\n        { value: "tab3", label: "Tab 3" },\n      ]}\n      selectedValue="tab1"\n    />', '<Tabs\n      variant="underline"\n      tabs={[\n        { value: "tab1", label: "Tab 1" },\n        { value: "tab2", label: "Tab 2" },\n        { value: "tab3", label: "Tab 3" },\n      ]}\n      selectedValue="tab1"\n    />', '<div className="space-y-4">\n      <Tabs\n        tabs={[\n          { value: "tab1", label: "Tab 1" },\n          { value: "tab2", label: "Tab 2" },\n          { value: "tab3", label: "Tab 3" },\n        ]}\n        value={activeTab}\n        onValueChange={setActiveTab}\n      />\n      <p className="text-sm text-kumo-subtle">\n        Active tab: <code className="text-sm">{activeTab}</code>\n      </p>\n    </div>', '<div className="w-full max-w-md">\n      <Tabs\n        tabs={[\n          { value: "overview", label: "Overview" },\n          { value: "analytics", label: "Analytics" },\n          { value: "reports", label: "Reports" },\n          { value: "notifications", label: "Notifications" },\n          { value: "settings", label: "Settings" },\n          { value: "billing", label: "Billing" },\n          { value: "security", label: "Security" },\n          { value: "integrations", label: "Integrations" },\n        ]}\n        selectedValue="overview"\n      />\n    </div>', '<div className="w-full max-w-xs">\n      <Tabs\n        tabs={[\n          { value: "overview", label: "Overview" },\n          { value: "analytics", label: "Analytics" },\n          { value: "reports", label: "Reports" },\n          { value: "notifications", label: "Notifications" },\n          { value: "settings", label: "Settings" },\n          { value: "billing", label: "Billing" },\n          { value: "security", label: "Security" },\n          { value: "integrations", label: "Integrations" },\n        ]}\n        selectedValue="overview"\n      />\n    </div>', '<div className="space-y-3">\n      <div className="w-full max-w-[588px]">\n        <Tabs tabs={tabs} selectedValue="settings" />\n      </div>\n      <div className="flex items-center gap-3 text-sm text-kumo-subtle">\n        <button\n          type="button"\n          className="rounded-md border border-kumo-line bg-kumo-base px-2.5 py-1 text-kumo-default hover:bg-kumo-tint focus:ring-2 focus:ring-kumo-brand focus:outline-none"\n          onClick={() => setShowExtraTabs((current) => !current)}\n        >\n          Toggle extra tabs\n        </button>\n        <span>{showExtraTabs ? "10 tabs" : "7 tabs"}</span>\n      </div>\n    </div>', '<div className="flex flex-col items-start gap-6">\n      <div>\n        <p className="mb-2 text-sm text-kumo-subtle">Segmented sm</p>\n        <Tabs\n          variant="segmented"\n          size="sm"\n          tabs={[\n            { value: "tab1", label: "Tab 1" },\n            { value: "tab2", label: "Tab 2" },\n            { value: "tab3", label: "Tab 3" },\n          ]}\n          selectedValue="tab1"\n        />\n      </div>\n      <div>\n        <p className="mb-2 text-sm text-kumo-subtle">Underline sm</p>\n        <Tabs\n          variant="underline"\n          size="sm"\n          tabs={[\n            { value: "tab1", label: "Tab 1" },\n            { value: "tab2", label: "Tab 2" },\n            { value: "tab3", label: "Tab 3" },\n          ]}\n          selectedValue="tab1"\n        />\n      </div>\n    </div>', '<Tabs\n      tabs={[\n        {\n          value: "tab1",\n          label: "Regular Tab",\n        },\n        {\n          value: "tab2",\n          label: "Link Tab",\n          nativeButton: false,\n          render: (props) => <a {...props} href="#tab2" />,\n        },\n        {\n          value: "tab3",\n          label: "Cloudflare",\n          nativeButton: false,\n          render: (props) => (\n            <a {...props} href="https://cloudflare.com" target="_blank" />\n          ),\n        },\n      ]}\n      selectedValue="tab1"\n    />'], colors: ["bg-kumo-base", "bg-kumo-brand", "bg-kumo-recessed", "bg-kumo-tint", "border-kumo-hairline", "ring-kumo-brand", "ring-kumo-focus", "ring-kumo-hairline", "ring-kumo-line", "text-kumo-default", "text-kumo-subtle"], styling: { container: { height: 34, borderRadius: 8, background: "color-accent", padding: 1 }, tab: { paddingX: 10, verticalMargin: 1, fontSize: 16, fontWeight: 500, borderRadius: 8, activeColor: "text-color-surface", inactiveColor: "text-color-label" }, indicator: { background: "color-surface-secondary", ring: "color-color-2", borderRadius: 6, shadow: "shadow-sm" } } }, TagInput: { name: "TagInput", type: "component", description: "TagInput component", importPath: "@cloudflare/kumo", category: "Input", props: { alt: { type: "string", optional: true }, autoComplete: { type: "React.HTMLInputAutoCompleteAttribute", optional: true }, checked: { type: "boolean", optional: true }, height: { type: "number | string", optional: true }, list: { type: "string", optional: true }, name: { type: "string", optional: true, description: "Submits each accepted tag as a separate form value under this name." }, placeholder: { type: "string", optional: true }, readOnly: { type: "boolean", optional: true, description: "Prevents adding or removing tags while keeping the input focusable." }, required: { type: "boolean", optional: true, description: "Requires at least one accepted tag for native form validation. Like a native input, a `readOnly` TagInput is skipped by validation." }, type: { type: "React.HTMLInputTypeAttribute", optional: true }, width: { type: "number | string", optional: true }, className: { type: "string", optional: true }, id: { type: "string", optional: true }, lang: { type: "string", optional: true }, title: { type: "string", optional: true }, children: { type: "ReactNode", optional: true }, value: { type: "string[]", optional: true }, validateValue: { type: "object", optional: true }, maxValues: { type: "number", optional: true }, labels: { type: "TagInputLabels", optional: true, description: "Translated labels for generated input, action, and validation text." }, label: { type: "ReactNode", optional: true }, labelTooltip: { type: "ReactNode", optional: true }, description: { type: "ReactNode", optional: true }, error: { type: "string | object", optional: true }, variant: { type: "enum", optional: true, values: ["default", "error"], descriptions: { default: "Default tag input appearance.", error: "Error state for validation failures." }, default: "default" }, disabled: { type: "boolean", optional: true } }, examples: ['<TagInput\n      label="Recipients"\n      description="Paste comma- or newline-separated email addresses."\n      placeholder="name@example.com"\n      autoComplete="off"\n      value={recipients}\n      onValueChange={setRecipients}\n      validateValue={(value) => /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(value)}\n    />', '<TagInput\n      defaultValue={["frontend", "priority"]}\n      label="Labels"\n      description="Accepts any non-empty value."\n      placeholder="Add a label"\n    />', '<TagInput\n      defaultValue={["alpha"]}\n      label="Access groups"\n      maxValues={3}\n      description="A maximum of three groups."\n      placeholder="Type a group name"\n    />', '<form\n      className="flex w-full max-w-md flex-col gap-3"\n      onSubmit={(event) => {\n        event.preventDefault();\n        const data = new FormData(event.currentTarget);\n        setSubmitted(data.getAll("topics").map(String));\n      }}\n    >\n      <TagInput\n        name="topics"\n        required\n        label="Topics"\n        description="Add at least one topic, then submit."\n        placeholder="Add a topic"\n      />\n      <div className="flex items-center gap-3">\n        <Button type="submit" variant="primary">\n          Submit\n        </Button>\n        {submitted ? (\n          <code className="text-sm text-kumo-subtle">\n            topics: {JSON.stringify(submitted)}\n          </code>\n        ) : null}\n      </div>\n    </form>', `<TagInput
      readOnly
      defaultValue={["billing", "dns", "workers"]}
      label="Assigned teams"
      description="Managed by your organization's administrator."
    />`, '<TagInput\n      defaultValue={["uno"]}\n      label="Etiquetas"\n      labels={{\n        input: "Agregar etiqueta",\n        removeValue: (value) => `Eliminar ${value}`,\n        invalidValue: (value) => `${value} no es valido.`,\n        maxValuesReached: (maxValues) => `Maximo de ${maxValues} etiquetas.`,\n      }}\n      maxValues={3}\n      placeholder="Agregar una etiqueta"\n    />'], colors: ["bg-kumo-overlay", "ring-kumo-hairline", "text-kumo-default"], styling: { baseClasses: "flex flex-wrap items-center" } }, Text: { name: "Text", type: "component", description: "Text component", importPath: "@cloudflare/kumo", category: "Display", props: { variant: { type: "enum", optional: true, description: 'Text style variant. Determines color, font, and weight.\n- `"heading"` \u2014 Heading text (16px by default, 20px with `size="lg"`; semibold)\n- `"heading1"` \u2014 Deprecated; use `"heading"` (30px, semibold)\n- `"heading2"` \u2014 Deprecated; use `"heading"` (24px, semibold)\n- `"heading3"` \u2014 Deprecated; use `"heading"` (16px, semibold)\n- `"body"` \u2014 Default body text\n- `"secondary"` \u2014 Muted text for secondary information\n- `"success"` \u2014 Success state text\n- `"error"` \u2014 Error state text\n- `"mono"` \u2014 Monospace text for code\n- `"mono-secondary"` \u2014 Muted monospace text', values: ["heading", "heading1", "heading2", "heading3", "body", "secondary", "success", "error", "mono", "mono-secondary"], descriptions: { heading: "Heading text (16px by default, 20px at large size)", heading1: "Deprecated large heading for page titles; use heading instead", heading2: "Deprecated medium heading for section titles; use heading instead", heading3: "Deprecated small heading for subsections; use heading instead", body: "Default body text", secondary: "Muted text for secondary information", success: "Success state text", error: "Error state text", mono: "Monospace text for code", "mono-secondary": "Muted monospace text" }, classes: { heading: "text-lg font-semibold", heading1: "text-3xl font-semibold", heading2: "text-2xl font-semibold", heading3: "text-lg font-semibold", body: "text-kumo-default", secondary: "text-kumo-subtle", success: "text-kumo-link", error: "text-kumo-danger", mono: "font-mono", "mono-secondary": "font-mono text-kumo-subtle" }, default: "body" }, size: { type: "enum", optional: true, description: 'Text size. Supported values depend on the variant:\n- `"heading"` \u2014 16px when omitted, or 20px with `"lg"`\n- Body variants \u2014 `"xs"` (12px), `"sm"` (13px), `"base"` (14px),   or `"lg"` (16px)\n- Monospace variants \u2014 13px when omitted, or 14px with `"lg"`', values: ["xs", "sm", "base", "lg"], descriptions: { xs: "Extra small text", sm: "Small text", base: "Default text size", lg: "Large text" }, classes: { xs: "text-xs", sm: "text-sm", base: "text-base", lg: "text-lg" }, default: "base" }, bold: { type: "boolean", optional: true, description: "Whether to use bold font weight (only applies to body variants)." }, truncate: { type: "boolean", optional: true, description: "Whether to truncate overflowing text with an ellipsis. Adds `truncate min-w-0` classes." }, as: { type: "enum", optional: true, description: 'The HTML element to render. Accepts headings (`"h1"`\u2013`"h6"`), block text (`"p"`, `"pre"`), inline text (`"span"`, `"code"`, `"em"`, `"strong"`, `"small"`, `"abbr"`, `"time"`), form-related (`"label"`, `"legend"`), list/definition (`"dt"`, `"dd"`, `"li"`), and `"figcaption"`.\n\n- **Optional** for `"heading"` (defaults to `"span"`). Pass the heading   element that reflects this text\'s place in the document outline.\n- **Required** for deprecated heading variants (`"heading1"`,   `"heading2"`, `"heading3"`).\n- **Optional** for body variants (defaults to `"p"`) and monospace   variants (defaults to `"span"`).', values: ["h1", "h2", "h3", "h4", "h5", "h6", "p", "span", "label", "dt", "dd", "li", "figcaption", "legend", "pre", "code", "em", "strong", "small", "abbr", "time"] }, children: { type: "ReactNode", optional: true, description: "Text content." } }, examples: ['<div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">\n      <div className="flex flex-col justify-end gap-1 rounded-lg border border-kumo-hairline bg-kumo-base p-4">\n        <Text variant="heading">Heading</Text>\n        <Text variant="mono-secondary">text-lg (16px)</Text>\n      </div>\n      <div className="flex flex-col justify-end gap-1 rounded-lg border border-kumo-hairline bg-kumo-base p-4">\n        <Text variant="heading" size="lg" as="h2">\n          Heading large\n        </Text>\n        <Text variant="mono-secondary">text-xl (20px)</Text>\n      </div>\n      <div className="flex flex-col justify-end gap-1 rounded-lg border border-kumo-hairline bg-kumo-base p-4">\n        <Text>Body</Text>\n        <Text variant="mono-secondary">text-base (14px)</Text>\n      </div>\n      <div className="flex flex-col justify-end gap-1 rounded-lg border border-kumo-hairline bg-kumo-base p-4">\n        <Text bold>Body bold</Text>\n        <Text variant="mono-secondary">text-base (14px)</Text>\n      </div>\n      <div className="flex flex-col justify-end gap-1 rounded-lg border border-kumo-hairline bg-kumo-base p-4">\n        <Text size="lg">Body lg</Text>\n        <Text variant="mono-secondary">text-lg (16px)</Text>\n      </div>\n      <div className="flex flex-col justify-end gap-1 rounded-lg border border-kumo-hairline bg-kumo-base p-4">\n        <Text size="sm">Body sm</Text>\n        <Text variant="mono-secondary">text-sm (13px)</Text>\n      </div>\n      <div className="flex flex-col justify-end gap-1 rounded-lg border border-kumo-hairline bg-kumo-base p-4">\n        <Text size="xs">Body xs</Text>\n        <Text variant="mono-secondary">text-xs (12px)</Text>\n      </div>\n      <div className="flex flex-col justify-end gap-1 rounded-lg border border-kumo-hairline bg-kumo-base p-4">\n        <Text variant="secondary">Body secondary</Text>\n        <Text variant="mono-secondary">text-base (14px)</Text>\n      </div>\n      <div className="flex flex-col justify-end gap-1 rounded-lg border border-kumo-hairline bg-kumo-base p-4">\n        <Text variant="mono">Monospace</Text>\n        <Text variant="mono-secondary">text-sm (13px)</Text>\n      </div>\n      <div className="flex flex-col justify-end gap-1 rounded-lg border border-kumo-hairline bg-kumo-base p-4">\n        <Text variant="mono" size="lg">\n          Monospace lg\n        </Text>\n        <Text variant="mono-secondary">text-base (14px)</Text>\n      </div>\n      <div className="flex flex-col justify-end gap-1 rounded-lg border border-kumo-hairline bg-kumo-base p-4">\n        <Text variant="mono-secondary">Monospace secondary</Text>\n        <Text variant="mono-secondary">text-sm (13px)</Text>\n      </div>\n      <div className="flex flex-col justify-end gap-1 rounded-lg border border-kumo-hairline bg-kumo-base p-4">\n        <Text variant="success">Success</Text>\n        <Text variant="mono-secondary">text-base (14px)</Text>\n      </div>\n      <div className="flex flex-col justify-end gap-1 rounded-lg border border-kumo-hairline bg-kumo-base p-4">\n        <Text variant="error">Error</Text>\n        <Text variant="mono-secondary">text-base (14px)</Text>\n      </div>\n    </div>', '<div className="w-64 rounded-lg border border-kumo-hairline bg-kumo-base p-4">\n      <Text truncate>\n        This is a long piece of text that will be truncated with an ellipsis\n        when it overflows its container.\n      </Text>\n    </div>'], colors: ["text-kumo-danger", "text-kumo-default", "text-kumo-link", "text-kumo-subtle"], styling: { fontSizes: { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, "2xl": 24, "3xl": 30 }, fontWeights: { normal: 400, medium: 500, semibold: 600 }, baseColor: "text-kumo-default", variantColors: { body: "text-kumo-default", secondary: "text-kumo-subtle", success: "text-kumo-link", error: "text-kumo-danger", mono: "text-kumo-default", "mono-secondary": "text-kumo-subtle" }, fontFamilies: { default: "sans-serif", mono: "monospace" } } }, TimeseriesChart: { name: "TimeseriesChart", type: "component", description: "TimeseriesChart \u2014 a time-series line or bar chart.", importPath: "@cloudflare/kumo", category: "Data Visualization", props: { echarts: { type: "typeof echarts", required: true, description: "The ECharts core instance imported by the consumer. Passed in rather than imported directly so the consumer controls which ECharts modules are bundled (tree-shaking)." }, type: { type: '"line" | "bar"', optional: true, description: 'Visual style of each series. Defaults to `"line"`.' }, data: { type: "TimeseriesData[]", required: true, description: "Array of time series data to display on the chart" }, markers: { type: "TimeseriesMarker[]", optional: true, description: "Vertical reference markers rendered on the time axis." }, thresholds: { type: "TimeseriesThreshold[]", optional: true, description: "Horizontal threshold lines rendered on the value axis." }, xAxisName: { type: "string", optional: true, description: "Label for the x-axis (time axis)" }, xAxisTickCount: { type: "number", optional: true, description: "Number of ticks to display on the x-axis" }, xAxisHideLabelOverlap: { type: "boolean", optional: true, description: "Whether overlapping x-axis labels are automatically hidden. Defaults to `true`." }, xAxisTickFormat: { type: "(value: number) => string", optional: true, description: "Custom formatter for x-axis tick labels. Receives the raw timestamp in milliseconds and returns a display string, overriding ECharts' built-in time formatting." }, yAxisTickFormat: { type: "(value: number) => string", optional: true, description: "Custom formatter for y-axis tick labels. Receives the raw value and returns a display string. When omitted, ECharts' built-in formatter is used." }, yAxisTickLabelFormat: { type: "(value: number) => string", optional: true }, yAxisName: { type: "string", optional: true, description: "Label for the y-axis (value axis)" }, yAxisTickCount: { type: "number", optional: true, description: "Number of ticks to display on the y-axis" }, yAxisMinInterval: { type: "number", optional: true, description: "Minimum interval between y-axis ticks. Set to `1` for discrete count data so ECharts does not render fractional tick marks." }, tooltipValueFormat: { type: "(value: number) => string", optional: true, description: "Custom formatter for tooltip values. Receives the raw y-value and returns a display string. When omitted, the raw value is shown. Takes precedence over the deprecated `yAxisTickLabelFormat` prop." }, tooltipTimestampFormat: { type: "(timestamp: number) => string", optional: true, description: "Custom formatter for tooltip timestamps. Receives the raw timestamp in milliseconds and returns a display string. Applies to standard series and marker tooltips. When omitted, timestamps are formatted using the browser's locale and time zone." }, tooltipFooter: { type: "string", optional: true, description: "Footer text rendered below the series rows in the tooltip. Intended for brief context such as data freshness or aggregation details. Available for every `TimeseriesChart` configuration." }, tooltipMode: { type: '"all" | "single"', optional: true, description: 'Controls which series are shown in the tooltip. - `"all"` \u2014 show all series at the hovered timestamp (default) - `"single"` \u2014 show only the series whose value is closest to the cursor' }, tooltipMaxItems: { type: "number", optional: true, description: 'Maximum number of series rows shown in the tooltip when `tooltipMode` is `"all"`. Additional series are hidden with a `+N more` footer. Defaults to `10`.' }, tooltipBoundary: { type: '"clipping-ancestors" | Element | Element[]', optional: true, description: "Constrains the tooltip to stay within a specific element or region. By default the tooltip avoids overflowing any clipping ancestor (scroll containers, viewports, etc.). Pass an `Element` or array of elements to restrict the tooltip to a specific container." }, tooltipFollowCursor: { type: '"both" | "x"', optional: true, description: 'Which axis the tooltip follows the cursor on. - `"both"` \u2014 tooltip tracks the cursor on both axes, staying near the pointer at all times. This is the default and matches the behaviour of ECharts\' built-in tooltip. - `"x"` \u2014 tooltip follows the cursor horizontally but is locked to a fixed vertical position relative to the chart. This keeps the tooltip out of the way of the data and avoids vertical jitter as series values change \u2014 the same approach used by Recharts and many dashboard UIs. Only these two modes are offered because the x-axis is always time in a `TimeseriesChart`: y-only tracking and fully-fixed positioning don\'t produce useful tooltip behaviour for time-series data. Powered by Base UI Tooltip\'s `trackCursorAxis` under the hood.' }, incomplete: { type: "{ before?: number; after?: number }", optional: true, description: "Indicates incomplete data periods with optional before/after timestamps in ms" }, enableLegendSelection: { type: "boolean", optional: true, description: 'When `true`, adds a hidden ECharts legend so consumers can drive series visibility imperatively via the `legendSelect` / `legendUnSelect` / `legendToggleSelect` actions (e.g. to build a custom interactive legend). Toggled-off series are also excluded from the tooltip. Requires the consumer to register ECharts\' `LegendComponent` (`echarts.use([LegendComponent])`); otherwise the legend actions no-op and, in development, ECharts logs a "component legend is used but not imported" warning.' }, height: { type: "number", optional: true, description: "Height of the chart in pixels. Defaults to `350`." }, isDarkMode: { type: "boolean", optional: true, description: "When `true`, switches the chart to ECharts' built-in dark theme" }, gradient: { type: "boolean", optional: true, description: 'When `true`, renders a vertical gradient fill beneath each line series. The gradient fades from the series\' color at the top to transparent at the bottom. Has no effect when `type` is `"bar"`.' }, loading: { type: "boolean", optional: true, description: "When `true`, hides the chart and displays a skeleton matching the chart type with a subtle shimmer." }, ariaDescription: { type: "string", optional: true, description: "Accessible description for screen readers. When provided, it is passed to ECharts' `aria.label.description` and announced when the chart receives focus. Consumers are responsible for writing a meaningful description \u2014 see the W3C guidance on complex images for recommendations." }, optionUpdateBehavior: { type: "SetOptionOpts", optional: true, description: "Additional options passed as the second argument to `chart.setOption()`. Defaults to `{ notMerge: false, lazyUpdate: true }`." } }, examples: ["<Chart\n      echarts={echarts}\n      options={options}\n      height={400}\n      isDarkMode={isDarkMode}\n    />", '<TimeseriesChart\n      echarts={echarts}\n      isDarkMode={isDarkMode}\n      data={data}\n      xAxisName="Time (UTC)"\n      yAxisName="Count"\n    />', '<TimeseriesChart\n      echarts={echarts}\n      isDarkMode={isDarkMode}\n      data={data}\n      xAxisName="Time (UTC)"\n      yAxisName="Requests"\n      yAxisMinInterval={1}\n    />', '<TimeseriesChart\n      echarts={echarts}\n      isDarkMode={isDarkMode}\n      data={data}\n      markers={markers}\n      xAxisName="Time (UTC)"\n      yAxisName="Count"\n    />', '<TimeseriesChart\n      echarts={echarts}\n      isDarkMode={isDarkMode}\n      data={data}\n      thresholds={[\n        {\n          value: 55,\n          label: "Memory limit",\n          color: ChartPalette.semantic("Attention", isDarkMode),\n        },\n      ]}\n      xAxisName="Time (UTC)"\n      yAxisName="Memory (MB)"\n    />', '<TimeseriesChart\n      echarts={echarts}\n      isDarkMode={isDarkMode}\n      data={data}\n      xAxisName="Time (UTC)"\n      yAxisName="Requests"\n      xAxisTickFormat={(timestamp) =>\n        new Intl.DateTimeFormat(undefined, {\n          timeZone: "UTC",\n          hour: "2-digit",\n          minute: "2-digit",\n        }).format(timestamp)\n      }\n      yAxisTickFormat={(value) => {\n        if (value >= 1000) return `${value / 1000}k`;\n        return value.toString();\n      }}\n      tooltipValueFormat={(value) => `${(value / 1000).toFixed(1)}k requests`}\n      tooltipTimestampFormat={(timestamp) =>\n        new Intl.DateTimeFormat(undefined, {\n          timeZone: "UTC",\n          dateStyle: "medium",\n          timeStyle: "medium",\n        }).format(timestamp)\n      }\n    />', "<TimeseriesChart\n      yAxisTickCount={2}\n      echarts={echarts}\n      isDarkMode={isDarkMode}\n      data={data}\n      height={160}\n    />", '<TimeseriesChart\n      echarts={echarts}\n      isDarkMode={isDarkMode}\n      data={data}\n      xAxisName="Time (UTC)"\n      yAxisName="Count"\n      gradient\n    />', '<TimeseriesChart\n      echarts={echarts}\n      isDarkMode={isDarkMode}\n      data={data}\n      xAxisName="Time (UTC)"\n      yAxisName="Mbps"\n      incomplete={{ after: incompleteTimestamp }}\n    />', '<TimeseriesChart\n      echarts={echarts}\n      isDarkMode={isDarkMode}\n      data={data}\n      xAxisName="Time (UTC)"\n      yAxisName="%"\n      onTimeRangeChange={(from, to) => {\n        alert(\n          `Selected range:\\nFrom: ${new Date(from).toLocaleString()}\\nTo: ${new Date(to).toLocaleString()}`,\n        );\n      }}\n    />', "<Chart\n      echarts={echarts}\n      options={options}\n      height={160}\n      isDarkMode={isDarkMode}\n    />", '<div className="space-y-4">\n      <h3 className="text-sm font-medium">Active State</h3>\n\n      <div className="flex flex-wrap gap-4 divide-x divide-kumo-hairline">\n        <ChartLegend.LargeItem\n          name="Requests"\n          color={ChartPalette.semantic("Neutral", isDarkMode)}\n          value="1,234"\n          unit="req/s"\n        />\n        <ChartLegend.LargeItem\n          name="Storage"\n          color={ChartPalette.semantic("Attention", isDarkMode)}\n          value="56"\n          unit="GB"\n        />\n        <ChartLegend.LargeItem\n          name="Warnings"\n          color={ChartPalette.semantic("Warning", isDarkMode)}\n          value="128"\n        />\n      </div>\n\n      <h3 className="mt-12 text-sm font-medium">Inactive State</h3>\n\n      <div className="flex flex-wrap gap-4 divide-x divide-kumo-hairline">\n        <ChartLegend.LargeItem\n          name="Requests"\n          color={ChartPalette.semantic("Neutral", isDarkMode)}\n          value="1,234"\n          unit="req/s"\n          inactive\n        />\n        <ChartLegend.LargeItem\n          name="Storage"\n          color={ChartPalette.semantic("Attention", isDarkMode)}\n          value="56"\n          unit="GB"\n          inactive\n        />\n        <ChartLegend.LargeItem\n          name="Warnings"\n          color={ChartPalette.semantic("Warning", isDarkMode)}\n          value="128"\n          inactive\n        />\n      </div>\n\n      <h3 className="mt-12 text-sm font-medium">Loading state</h3>\n\n      <div className="flex flex-wrap gap-4 divide-x divide-kumo-hairline">\n        <ChartLegend.LargeItem loading />\n      </div>\n    </div>', '<div className="space-y-4">\n      <h3 className="text-sm font-medium">Active State</h3>\n      <div className="flex flex-wrap gap-4">\n        <ChartLegend.SmallItem\n          name="Requests"\n          color={ChartPalette.semantic("Neutral", isDarkMode)}\n          value="1,234"\n          unit="req/s"\n        />\n        <ChartLegend.SmallItem\n          name="Storage"\n          color={ChartPalette.semantic("Attention", isDarkMode)}\n          value="56"\n          unit="GB"\n        />\n        <ChartLegend.SmallItem\n          name="Warnings"\n          color={ChartPalette.semantic("Warning", isDarkMode)}\n          value="128"\n        />\n      </div>\n\n      <h3 className="mt-12 text-sm font-medium">Inactive State</h3>\n      <div className="flex flex-wrap gap-4">\n        <ChartLegend.SmallItem\n          name="Requests"\n          color={ChartPalette.semantic("Neutral", isDarkMode)}\n          value="1,234"\n          unit="req/s"\n          inactive\n        />\n        <ChartLegend.SmallItem\n          name="Storage"\n          color={ChartPalette.semantic("Attention", isDarkMode)}\n          value="56"\n          unit="GB"\n          inactive\n        />\n        <ChartLegend.SmallItem\n          name="Warnings"\n          color={ChartPalette.semantic("Warning", isDarkMode)}\n          value="128"\n          inactive\n        />\n      </div>\n\n      <h3 className="mt-12 text-sm font-medium">Loading state</h3>\n\n      <div className="flex flex-wrap gap-4">\n        <ChartLegend.SmallItem loading />\n      </div>\n    </div>', '<TimeseriesChart\n      echarts={echarts}\n      isDarkMode={isDarkMode}\n      type="bar"\n      data={data}\n      xAxisName="Time (UTC)"\n      yAxisName="Count"\n      tooltipValueFormat={(r) => r.toFixed(2)}\n    />', '<div className="flex w-full flex-1 flex-col">\n      <TimeseriesChart\n        echarts={echarts}\n        isDarkMode={isDarkMode}\n        xAxisName="Time (UTC)"\n        yAxisName="Count"\n        data={[]}\n        loading\n      />\n    </div>', '<div className="flex w-full flex-1 flex-col">\n      <TimeseriesChart\n        echarts={echarts}\n        isDarkMode={isDarkMode}\n        type="bar"\n        xAxisName="Time (UTC)"\n        yAxisName="Count"\n        data={[]}\n        loading\n      />\n    </div>', '<div className="flex w-full flex-1 flex-col gap-3">\n      <div className="flex items-center justify-between">\n        <div className="flex flex-wrap gap-4">\n          {data.map((series) => (\n            <ChartLegend.SmallItem\n              loading={loading}\n              key={series.name}\n              name={series.name}\n              color={series.color}\n              value={Math.round(series.data.at(-1)?.[1] ?? 0).toLocaleString()}\n            />\n          ))}\n        </div>\n        <Switch\n          label="Loading"\n          checked={loading}\n          onCheckedChange={setLoading}\n        />\n      </div>\n      <TimeseriesChart\n        echarts={echarts}\n        isDarkMode={isDarkMode}\n        xAxisName="Time (UTC)"\n        yAxisName="Count"\n        data={loading ? [] : data}\n        loading={loading}\n      />\n    </div>', '<LayerCard>\n      <LayerCard.Secondary>Read latency</LayerCard.Secondary>\n      <LayerCard.Primary>\n        <div className="mb-2 flex gap-4 divide-x divide-kumo-hairline px-2">\n          <ChartLegend.LargeItem\n            name="P99"\n            color={ChartPalette.semantic("Attention", isDarkMode)}\n            value="124"\n            unit="ms"\n          />\n          <ChartLegend.LargeItem\n            name="P95"\n            color={ChartPalette.semantic("Warning", isDarkMode)}\n            value="76"\n            unit="ms"\n          />\n          <ChartLegend.LargeItem\n            name="P75"\n            color={ChartPalette.semantic("Neutral", isDarkMode)}\n            value="32"\n            unit="ms"\n          />\n          <ChartLegend.LargeItem\n            name="P50"\n            color={ChartPalette.semantic("Neutral", isDarkMode)}\n            value="10"\n            unit="ms"\n          />\n        </div>\n        <TimeseriesChart\n          xAxisName="Time (UTC)"\n          echarts={echarts}\n          isDarkMode={isDarkMode}\n          data={data}\n          height={300}\n          tooltipFooter="Percentiles use a five-minute rolling window."\n        />\n      </LayerCard.Primary>\n    </LayerCard>', '<LayerCard>\n      <LayerCard.Secondary>Read latency</LayerCard.Secondary>\n      <LayerCard.Primary>\n        <div className="mb-2 flex divide-x divide-kumo-line px-2">\n          {series.map((s) => (\n            <ChartLegend.LargeItem\n              key={s.name}\n              name={s.name}\n              color={s.color}\n              value={s.value}\n              unit={s.unit}\n              inactive={hoveredSeries !== null && hoveredSeries !== s.name}\n              onPointerEnter={() => {\n                setHoveredSeries(s.name);\n                chartRef.current?.dispatchAction({\n                  type: "highlight",\n                  seriesName: s.name,\n                });\n              }}\n              onPointerLeave={() => {\n                setHoveredSeries(null);\n                chartRef.current?.dispatchAction({\n                  type: "downplay",\n                  seriesName: s.name,\n                });\n              }}\n              className="not-first:pl-4"\n            />\n          ))}\n        </div>\n        <TimeseriesChart\n          ref={chartRef}\n          xAxisName="Time (UTC)"\n          echarts={echarts}\n          isDarkMode={isDarkMode}\n          data={data}\n          height={300}\n        />\n      </LayerCard.Primary>\n    </LayerCard>', '<LayerCard>\n      <LayerCard.Secondary>Read latency</LayerCard.Secondary>\n      <LayerCard.Primary>\n        <div className="mb-2 flex divide-x divide-kumo-line px-2">\n          {series.map((s) => (\n            <ChartLegend.LargeItem\n              key={s.name}\n              name={s.name}\n              color={s.color}\n              value={s.value}\n              unit={s.unit}\n              inactive={hiddenSeries[s.name] ?? false}\n              onClick={() => handleClick(s.name)}\n              className="not-first:pl-4"\n            />\n          ))}\n        </div>\n        <TimeseriesChart\n          ref={chartRef}\n          xAxisName="Time (UTC)"\n          echarts={echarts}\n          isDarkMode={isDarkMode}\n          data={data}\n          height={300}\n          enableLegendSelection\n        />\n      </LayerCard.Primary>\n    </LayerCard>', "<Chart\n      echarts={echarts}\n      options={options}\n      height={400}\n      isDarkMode={isDarkMode}\n    />", '<div className="flex w-full flex-col gap-4">\n      <Select\n        label="Tooltip follow cursor"\n        value={selected}\n        onValueChange={(v) => {\n          if (v) setSelected(v);\n        }}\n        renderValue={(v) => v.label}\n      >\n        {FOLLOW_CURSOR_OPTIONS.map((opt) => (\n          <Select.Option key={opt.value} value={opt}>\n            {opt.label}\n          </Select.Option>\n        ))}\n      </Select>\n      <TimeseriesChart\n        echarts={echarts}\n        isDarkMode={isDarkMode}\n        data={data}\n        xAxisName="Time (UTC)"\n        yAxisName="Latency (ms)"\n        tooltipFollowCursor={selected.value}\n      />\n    </div>', '<div\n      ref={boundaryRef}\n      className="w-full overflow-auto rounded-lg border border-kumo-line"\n      style={{ height: 300 }}\n    >\n      <TimeseriesChart\n        echarts={echarts}\n        isDarkMode={isDarkMode}\n        data={data}\n        xAxisName="Time (UTC)"\n        yAxisName="Count"\n        height={280}\n        tooltipBoundary={boundary ?? undefined}\n      />\n    </div>'], colors: ["bg-kumo-base", "outline-kumo-line"] }, Toasty: { name: "Toasty", type: "component", description: "Toasty \u2014 toast notification provider and viewport.", importPath: "@cloudflare/kumo", category: "Feedback", props: { variant: { type: "enum", values: ["default", "success", "error", "warning", "info"], default: "default", descriptions: { default: "Default toast style", success: "Success toast for confirmations and positive outcomes", error: "Error toast for critical issues", warning: "Warning toast for cautionary messages", info: "Info toast for neutral informational messages" }, classes: { default: "border-kumo-fill bg-kumo-base", success: "ring-[0.3px] ring-kumo-success bg-kumo-base [&_[data-toast-icon]]:text-kumo-success [&_[data-toast-title]]:text-kumo-success [&_[data-toast-description]]:text-kumo-success", error: "ring-[0.3px] ring-kumo-danger bg-kumo-base [&_[data-toast-icon]]:text-kumo-danger [&_[data-toast-title]]:text-kumo-danger [&_[data-toast-description]]:text-kumo-danger", warning: "ring-[0.3px] ring-kumo-warning bg-kumo-base [&_[data-toast-icon]]:text-kumo-warning [&_[data-toast-title]]:text-kumo-warning [&_[data-toast-description]]:text-kumo-warning", info: "ring-[0.3px] ring-kumo-info bg-kumo-control [&_[data-toast-icon]]:text-kumo-info [&_[data-toast-title]]:text-kumo-info [&_[data-toast-description]]:text-kumo-info" } }, children: { type: "React.ReactNode", required: true, description: "Application content. Toasts render via a portal above this." }, container: { type: "PortalContainer", optional: true, description: "Container element for the portal. Use this to render toasts inside a Shadow DOM or custom container. Overrides `KumoPortalProvider` context." }, toastManager: { type: "ReturnType<typeof createKumoToastManager>", optional: true, description: "Optional toast manager created by `createKumoToastManager()`. When provided, allows code outside the React tree (timers, module-load callbacks, query-cache listeners) to dispatch toasts via the same dedupe-aware manager that `useKumoToastManager()` returns inside the tree. Forwarded to the underlying `@base-ui/react/toast` `Toast.Provider` `toastManager` prop \u2014 see https://base-ui.com/react/components/toast for the upstream primitive." } }, examples: ["<Toasty>\n      <ToastTriggerButton />\n    </Toasty>", "<Toasty>\n      <ToastFunctionalUpdateButton />\n    </Toasty>", "<Toasty>\n      <ToastTitleOnlyButton />\n    </Toasty>", "<Toasty>\n      <ToastDescriptionOnlyButton />\n    </Toasty>", "<Toasty>\n      <ToastSuccessButton />\n    </Toasty>", "<Toasty>\n      <ToastMultipleButton />\n    </Toasty>", "<Toasty>\n      <ToastDeduplicatedButton />\n    </Toasty>", "<Toasty>\n      <ToastErrorButton />\n    </Toasty>", "<Toasty>\n      <ToastWarningButton />\n    </Toasty>", "<Toasty>\n      <ToastInfoButton />\n    </Toasty>", "<Toasty>\n      <ToastCustomContentButton />\n    </Toasty>", "<Toasty>\n      <ToastActionsButtons />\n    </Toasty>", "<Toasty>\n      <ToastPromiseButton />\n    </Toasty>"], colors: ["bg-kumo-base", "bg-kumo-control", "bg-kumo-danger", "bg-kumo-danger-tint", "bg-kumo-info", "bg-kumo-info-tint", "bg-kumo-success", "bg-kumo-success-tint", "bg-kumo-warning", "bg-kumo-warning-tint", "border-kumo-fill", "fill-kumo-danger", "fill-kumo-info", "fill-kumo-success", "fill-kumo-warning", "ring-kumo-danger", "ring-kumo-hairline", "ring-kumo-info", "ring-kumo-line", "ring-kumo-success", "ring-kumo-warning", "text-kumo-danger", "text-kumo-default", "text-kumo-info", "text-kumo-subtle", "text-kumo-success", "text-kumo-warning"], styling: { container: { width: 300, padding: 16, paddingY: 12, borderRadius: 8, background: "bg-kumo-base", border: "ring-[0.3px] ring-kumo-hairline", shadow: "shadow-lg", gap: 4 }, title: { fontSize: 16, fontWeight: 600, color: "text-color-surface" }, description: { fontSize: 14, fontWeight: 400, color: "text-color-muted" }, closeButton: { size: 20, iconSize: 16, iconName: "ph-x", iconColor: "text-color-muted", hoverBackground: "color-color-2", hoverColor: "text-color-label", borderRadius: 4 } } }, Toolbar: { name: "Toolbar", type: "component", description: "Toolbar component", importPath: "@cloudflare/kumo", category: "Action", props: { disabled: { type: "boolean", optional: true }, orientation: { type: "ToolbarRoot.Orientation", optional: true, description: "The orientation of the toolbar." }, loopFocus: { type: "boolean", optional: true, description: "If `true`, using keyboard navigation will wrap focus to the other end of the toolbar once the end is reached." }, id: { type: "string", optional: true }, lang: { type: "string", optional: true }, title: { type: "string", optional: true }, className: { type: "string | object", optional: true, description: "CSS class applied to the element, or a function that returns a class based on the component's state." }, render: { type: "ReactNode", optional: true, description: "Allows you to replace the component's HTML element with a different tag, or compose it with another component.\n\nAccepts a `ReactElement` or a function that returns the element to render." }, children: { type: "ReactNode", optional: true, description: "Toolbar controls rendered as one grouped card." }, size: { type: "enum", optional: true, description: "Locks every toolbar item to this size.", values: ["xs", "sm", "base", "lg"], descriptions: { xs: "Extra small toolbar for compact UIs", sm: "Small toolbar for secondary controls", base: "Default toolbar size", lg: "Large toolbar for prominent controls" }, classes: { xs: "text-xs", sm: "text-xs", base: "text-base", lg: "text-base" }, default: "base" } }, examples: ['<Toolbar className="w-full max-w-md">\n      <Toolbar.InputGroup aria-label="Search DNS records" className="flex-1">\n        <InputGroup.Addon>\n          <MagnifyingGlassIcon />\n        </InputGroup.Addon>\n        <InputGroup.Input placeholder="Search DNS records" />\n      </Toolbar.InputGroup>\n      <Toolbar.Button icon={FunnelSimpleIcon} aria-label="Filter" />\n      <Toolbar.Button icon={GearSixIcon} aria-label="Settings" />\n    </Toolbar>', '<div className="grid gap-3">\n      {(["xs", "sm", "base", "lg"] as const).map((size) => (\n        <div key={size} className="flex items-center gap-3">\n          <span className="w-10 text-sm text-kumo-subtle">{size}</span>\n          <Toolbar size={size} className="w-fit">\n            <Toolbar.Input\n              aria-label={`${size} search`}\n              placeholder="Search..."\n            />\n            <Toolbar.Button>Apply</Toolbar.Button>\n          </Toolbar>\n        </div>\n      ))}\n    </div>', '<Toolbar className="w-full max-w-md">\n      <Toolbar.Input\n        aria-label="Search DNS records"\n        placeholder="Search DNS records"\n        className="flex-1"\n      />\n      <Toolbar.Button icon={FunnelSimpleIcon} aria-label="Filter" />\n      <Toolbar.Button icon={GearSixIcon} aria-label="Settings" />\n    </Toolbar>', '<Toolbar className="w-full max-w-lg">\n      <Toolbar.InputGroup aria-label="Worker subdomain" className="flex-1">\n        <InputGroup.Input placeholder="my-worker" />\n        <InputGroup.Suffix>.workers.dev</InputGroup.Suffix>\n      </Toolbar.InputGroup>\n      <Toolbar.Button>Visit</Toolbar.Button>\n    </Toolbar>', "<Toolbar>\n      <Toolbar.Button icon={UploadSimpleIcon}>Upload</Toolbar.Button>\n      <Toolbar.Button icon={DownloadSimpleIcon}>Download</Toolbar.Button>\n    </Toolbar>", '<Toolbar>\n      <Toolbar.Link href="/components/button" icon={BookOpenIcon}>\n        Button documentation\n      </Toolbar.Link>\n      <Toolbar.Button icon={DownloadSimpleIcon}>Download</Toolbar.Button>\n    </Toolbar>', '<Toolbar className="w-full max-w-lg">\n      <Toolbar.Input\n        aria-label="Search records"\n        className="flex-1"\n        placeholder="Search"\n      />\n      <Toolbar.Button icon={MagnifyingGlassIcon} aria-label="Search" />\n    </Toolbar>', '<Toolbar>\n      <Toolbar.Button icon={FunnelSimpleIcon}>Filter</Toolbar.Button>\n      <Select\n        aria-label="Sort records"\n        defaultValue="name"\n        items={{ name: "Name", created: "Created date", status: "Status" }}\n        render={<Toolbar.Button />}\n      />\n      <Toolbar.Button icon={GearSixIcon} aria-label="View settings" />\n    </Toolbar>', '<Toolbar className="w-full max-w-md">\n      <Toolbar.Button icon={FunnelSimpleIcon}>Status</Toolbar.Button>\n      <Combobox items={toolbarComboboxItems}>\n        <Combobox.TriggerInput\n          aria-label="Filter status"\n          className="flex-1"\n          placeholder="Filter status\u2026"\n          render={<Toolbar.Input />}\n        />\n        <Combobox.Content>\n          <Combobox.List>\n            {(item: string) => (\n              <Combobox.Item key={item} value={item}>\n                {item}\n              </Combobox.Item>\n            )}\n          </Combobox.List>\n          <Combobox.Empty>No matching statuses.</Combobox.Empty>\n        </Combobox.Content>\n      </Combobox>\n    </Toolbar>'], colors: ["bg-kumo-control", "border-kumo-line", "ring-kumo-line"], subComponents: { Button: { name: "Button", description: "Button sub-component", props: {} }, Link: { name: "Link", description: "Link sub-component", props: {} }, Input: { name: "Input", description: "Input sub-component", props: {} }, InputGroup: { name: "InputGroup", description: "InputGroup sub-component", props: {} } } }, Tooltip: { name: "Tooltip", type: "component", description: "Accessible popup that shows additional information on hover/focus. Wrap your app or section with `<TooltipProvider>` to enable delay grouping.", importPath: "@cloudflare/kumo", category: "Overlay", props: { side: { type: "enum", values: ["top", "bottom", "left", "right"], default: "top", descriptions: { top: "Tooltip appears above the trigger", bottom: "Tooltip appears below the trigger", left: "Tooltip appears to the left of the trigger", right: "Tooltip appears to the right of the trigger" } }, className: { type: "string", description: "Additional CSS classes" }, children: { type: "ReactNode", description: "Child elements" }, content: { type: "ReactNode", required: true, description: "Content to display in the tooltip" } }, examples: ['<TooltipProvider>\n      <Tooltip\n        content="Add new item"\n        render={\n          <Button shape="square" icon={PlusIcon} aria-label="Add new item" />\n        }\n      />\n    </TooltipProvider>', '<TooltipProvider>\n      <Tooltip\n        content="Add"\n        render={<Button shape="square" icon={PlusIcon} aria-label="Add" />}\n      />\n    </TooltipProvider>', '<TooltipProvider>\n      <div className="flex gap-2">\n        <Tooltip\n          content="Add"\n          render={<Button shape="square" icon={PlusIcon} aria-label="Add" />}\n        />\n        <Tooltip\n          content="Change language"\n          render={\n            <Button\n              shape="square"\n              icon={TranslateIcon}\n              aria-label="Change language"\n            />\n          }\n        />\n      </div>\n    </TooltipProvider>', '<TooltipProvider>\n      <Tooltip\n        content="Click to learn more"\n        className="inline-flex items-center gap-1.5 rounded-full bg-kumo-brand px-3 py-1.5 text-sm font-medium text-white shadow-md transition-transform hover:scale-105 active:scale-95"\n      >\n        <Info className="size-4" />\n        <span>Help</span>\n      </Tooltip>\n    </TooltipProvider>', '<TooltipProvider>\n      <div className="flex w-full justify-between">\n        <Tooltip\n          content={longContent}\n          side="bottom"\n          render={<Button variant="secondary" />}\n        >\n          Near left edge\n        </Tooltip>\n        <Tooltip\n          content={longContent}\n          side="bottom"\n          render={<Button variant="secondary" />}\n        >\n          Centered\n        </Tooltip>\n        <Tooltip\n          content={longContent}\n          side="bottom"\n          render={<Button variant="secondary" />}\n        >\n          Near right edge\n        </Tooltip>\n      </div>\n    </TooltipProvider>', '<TooltipProvider>\n      <div className="flex gap-4">\n        <Tooltip\n          content="Opens after 1 second"\n          delay={1000}\n          render={<Button variant="secondary" />}\n        >\n          1s open delay\n        </Tooltip>\n        <Tooltip\n          content="Stays open 500ms after leaving"\n          closeDelay={500}\n          render={<Button variant="secondary" />}\n        >\n          500ms close delay\n        </Tooltip>\n        <Tooltip\n          content="Instant open, stays 1s"\n          delay={0}\n          closeDelay={1000}\n          render={<Button variant="secondary" />}\n        >\n          Instant + 1s close\n        </Tooltip>\n      </div>\n    </TooltipProvider>'], colors: ["bg-kumo-base", "fill-kumo-arrow-edge", "fill-kumo-arrow-stroke", "fill-kumo-base", "outline-kumo-line", "text-kumo-default"], subComponents: { Provider: { name: "Provider", description: "Groups multiple tooltips so that after the first tooltip is shown, switching to another skips the open delay. Place once at your app root or layout.", props: { delay: { type: "number", description: "How long to wait (ms) before opening a tooltip once the pointer enters the trigger.", default: "600" }, closeDelay: { type: "number", description: "How long to wait (ms) before closing a tooltip.", default: "0" }, timeout: { type: "number", description: "Grace period (ms) during which a just-closed tooltip's delay is skipped when another tooltip opens.", default: "400" } }, isPassThrough: true, baseComponent: "TooltipBase.Provider", usageExamples: ["<TooltipProvider>\n  <App />\n</TooltipProvider>"] } } }, InputArea: { name: "InputArea", type: "component", description: "Multi-line textarea input with Input variants and InputArea-specific dimensions", importPath: "@cloudflare/kumo (synthetic - uses Input component)", category: "Input", props: { size: { type: "enum", optional: true, description: 'Input size.\n- `"xs"` \u2014 Extra small for compact UIs\n- `"sm"` \u2014 Small for secondary fields\n- `"base"` \u2014 Default size\n- `"lg"` \u2014 Large for prominent fields', values: ["xs", "sm", "base", "lg"], descriptions: { xs: "Extra small for compact UIs", sm: "Small for secondary fields", base: "Default size", lg: "Large for prominent fields" }, default: "base" }, variant: { type: "enum", optional: true, description: "Visual variant of the textarea.", values: ["default", "error"], default: "default" }, label: { type: "ReactNode", optional: true, description: "Label content for the textarea (enables Field wrapper) \u2014 can be a string or any React node." }, labelTooltip: { type: "ReactNode", optional: true, description: "Tooltip content to display next to the label via an info icon." }, description: { type: "ReactNode", optional: true, description: "Helper text displayed below the textarea." }, error: { type: "string | { message: ReactNode; match: FieldErrorMatch }", optional: true, description: "Error message or validation error object." }, autoResize: { type: "boolean", optional: true, description: "Automatically resize the textarea based on its content.", default: "false" }, minRows: { type: "number", optional: true, description: "Minimum number of rows to display when `autoResize` is enabled.", default: "1" }, maxRows: { type: "number", optional: true, description: "Maximum number of rows to grow to when `autoResize` is enabled; content beyond this scrolls." }, onValueChange: { type: "(value: string) => void", optional: true, description: "Callback fired with the new string value on every change." } }, styling: { sizeVariants: { xs: { minHeight: 60, width: 200 }, sm: { minHeight: 72, width: 240 }, base: { minHeight: 88, width: 320 }, lg: { minHeight: 100, width: 360 } } }, examples: [], colors: [] } }, blocks: { Artifacts: { name: "Artifacts", type: "block", description: "Artifacts component", importPath: "artifacts/artifacts", category: "Display", props: { filterTreeOnSearch: { type: "boolean", required: false, optional: true, description: "Narrow the desktop sidebar to matching paths while the file finder is open." }, namespace: { type: "string | readonly string[]", required: false, optional: true, description: "Omit to use the server's default. Several namespaces share one list." }, className: { type: "string", required: false, optional: true }, refreshInterval: { type: "number", required: false, optional: true, description: "Refresh visible data while the page is active. Off by default." }, location: { type: "ArtifactsLocation | null", required: false, optional: true, description: 'Where the block is: a repository and the place in it, `{ view: "create" }`\nfor the create form, or `null` for the repository list. Pass it with\n`onLocationChange` to keep it in your own state or router. Left out, the\nblock keeps track itself.' }, defaultLocation: { type: "ArtifactsLocation | null", required: false, optional: true, description: "Where an uncontrolled block starts. Default `null`, the repository list." }, onLocationChange: { type: "(location: ArtifactsLocation | null, details: ArtifactsNavigateDetails) => void", required: false, optional: true, description: "Called whenever the user goes somewhere else, before the block shows it.\nUse it to update your router or application state." }, getHref: { type: "(location: ArtifactsLocation | null) => string", required: false, optional: true, description: "Builds the URL for a location. With it, every place the block links to\nrenders as a real link (through Kumo's `LinkProvider`), so it can be\nopened in a new tab or copied. A plain click still goes through\n`onLocationChange`. Without it, links render as buttons." }, onCreateRepo: { type: "(input: ArtifactsCreateRepoInput) => Promise<{ name: string; }>", required: false, optional: true, description: 'Shows "New repository". Resolve with the new repo to open it. Reject to show the error.' }, onImportRepo: { type: "(input: ArtifactsCreateRepoInput) => Promise<{ name: string; }>", required: false, optional: true, description: "Enable importing a repository from an HTTPS remote." }, onForkRepo: { type: "(name: string, source: ArtifactsRepoTarget) => Promise<{ name: string; }>", required: false, optional: true, description: "Shows Fork. `name` is the new repo's, in the source's namespace. Resolve with the fork to open it." }, onDeleteRepo: { type: "(repo: string, target: ArtifactsRepoTarget) => Promise<void>", required: false, optional: true, description: "Shows Delete. Resolve once the repository is gone; the block goes back to the list." }, onCreateToken: { type: "(scope: ArtifactsTokenScope, target: ArtifactsRepoTarget) => Promise<ArtifactsNewToken>", required: false, optional: true, description: 'Shows the Clone button and mints a short-lived token when the user clicks\n"Copy clone command". Omit when the user cannot clone the repository:\nthe clone button renders nothing without it. Mint the token on your\nserver, after checking the user may use the repo.' }, allowWriteTokens: { type: "boolean", required: false, optional: true, description: 'Mint read-write tokens in the clone popover. When `true`, cloning mints\nwith `"write"` scope (read & write). Default `false` (`"read"` scope,\nread-only).' }, onRevokeToken: { type: "(id: string, target: ArtifactsRepoTarget) => Promise<void>", required: false, optional: true, description: "Shows Revoke on active tokens." }, renderDiff: { type: "ComponentType<ArtifactsRenderDiffInput>", required: false, optional: true, description: "Draws a file's diff lines instead of the built-in viewer, such as one\nbuilt on another diff library. The block keeps drawing file headers." }, renderFileIcon: { type: "(path: string) => ReactNode", required: false, optional: true, description: "Renders a custom file icon for a repository path across the tree, search\nresults, file headers and diffs. Return `null`, `undefined`, or `false`\nto fall back to a matching preview's `icon` or the built-in file icon." }, repos: { type: "ArtifactsListLoader<ArtifactsRepo, ArtifactsReposArgs>", required: true, optional: false, description: "Search names and descriptions within the requested namespaces before paginating." }, repo: { type: "ArtifactsLoader<ArtifactsRepo, ArtifactsRepoTarget>", required: true, optional: false, description: "The open repository." }, refs: { type: "ArtifactsLoader<ArtifactsRefs, ArtifactsRepoTarget>", required: true, optional: false, description: "All branches and tags. A null default branch means no pushes yet." }, tree: { type: "ArtifactsLoader<readonly ArtifactsTreeEntry[], ArtifactsPathArgs>", required: true, optional: false, description: 'Immediate entries and type metadata. The root path is "".' }, file: { type: "ArtifactsLoader<ArtifactsFile, ArtifactsPathArgs>", required: true, optional: false, description: "One file, including a folder\u2019s README." }, paths: { type: "ArtifactsLoader<readonly string[], ArtifactsRefArgs>", required: true, optional: false, description: "Every file path at this revision. Reject incomplete results." }, commits: { type: "ArtifactsListLoader<ArtifactsCommit, ArtifactsRefArgs>", required: true, optional: false, description: "History, newest first. Later pages are pinned to the first page\u2019s head." }, commit: { type: "ArtifactsLoader<ArtifactsCommitDetail, ArtifactsCommitArgs>", required: true, optional: false, description: "Look up the commit by hash, including the files it touched." }, tokens: { type: "ArtifactsListLoader<ArtifactsToken, ArtifactsRepoTarget>", required: false, optional: true, description: "Authorized token metadata. Omit when the viewer cannot list tokens." }, commitDiff: { type: "ArtifactsLoader<ArtifactsCommitDiff, ArtifactsCommitArgs>", required: false, optional: true, description: "Full commit diff against the first parent. Omit to show changed file paths only (via `commit`)." }, compare: { type: "ArtifactsLoader<ArtifactsCompareDiff, ArtifactsCompareArgs>", required: false, optional: true, description: "Compare two branches, tags, or commits. Omit to hide the compare UI." } }, examples: ['import { Artifacts, type ArtifactsProps } from "./components/kumo/artifacts/artifacts";\n\nfunction starterLoaders() {\n  const files = new Map([\n    ["README.md", "# First repository\\n\\nOpen [config.json](config.json)."],\n    ["config.json", JSON.stringify({ theme: "light" }, null, 2)],\n  ]);\n  const commit = {\n    hash: "abc123456789",\n    message: "Add example configuration",\n    author: { name: "Sam", email: "sam@example.com" },\n    committedAt: "2026-12-01T12:00:00Z",\n  };\n  const entries = [...files.keys()].map((name) => ({\n    name,\n    type: "blob" as const,\n  }));\n  return {\n    repos: async ({ query }) => ({\n      items: [{ name: "docs" }].filter((row) =>\n        row.name.includes(query.toLowerCase()),\n      ),\n    }),\n    repo: async ({ repo }) => ({ name: repo, default_branch: "main" }),\n    refs: async () => ({\n      defaultBranch: "main",\n      branches: [{ name: "main", hash: commit.hash }],\n      tags: [],\n    }),\n    tree: async ({ path }) => (path ? [] : entries),\n    paths: async () => [...files.keys()],\n    file: async ({ path }) => {\n      const contents = files.get(path);\n      if (contents === undefined)\n        throw Object.assign(new Error("File unavailable"), {\n          code: "NOT_FOUND",\n        });\n      return { path, file: { contents } };\n    },\n    commits: async () => ({ items: [commit] }),\n    commit: async ({ hash }) => {\n      if (hash !== commit.hash)\n        throw Object.assign(new Error("Commit unavailable"), {\n          code: "NOT_FOUND",\n        });\n      return {\n        commit,\n        files: entries.map(({ name }) => ({\n          path: name,\n          status: "added" as const,\n        })),\n      };\n    },\n  } satisfies ArtifactsProps;\n}\n\nexport default function App() {\n  return <Artifacts {...starterLoaders()} />;\n}', 'import { Artifacts, type ArtifactsProps } from "./components/kumo/artifacts/artifacts";\n\nfunction starterLoaders() {\n  const files = new Map([\n    ["README.md", "# First repository\\n\\nOpen [config.json](config.json)."],\n    ["config.json", JSON.stringify({ theme: "light" }, null, 2)],\n  ]);\n  const commit = {\n    hash: "abc123456789",\n    message: "Add example configuration",\n    author: { name: "Sam", email: "sam@example.com" },\n    committedAt: "2026-12-01T12:00:00Z",\n  };\n  const entries = [...files.keys()].map((name) => ({\n    name,\n    type: "blob" as const,\n  }));\n  return {\n    repos: async ({ query }) => ({\n      items: [{ name: "docs" }].filter((row) =>\n        row.name.includes(query.toLowerCase()),\n      ),\n    }),\n    repo: async ({ repo }) => ({ name: repo, default_branch: "main" }),\n    refs: async () => ({\n      defaultBranch: "main",\n      branches: [{ name: "main", hash: commit.hash }],\n      tags: [],\n    }),\n    tree: async ({ path }) => (path ? [] : entries),\n    paths: async () => [...files.keys()],\n    file: async ({ path }) => {\n      const contents = files.get(path);\n      if (contents === undefined)\n        throw Object.assign(new Error("File unavailable"), {\n          code: "NOT_FOUND",\n        });\n      return { path, file: { contents } };\n    },\n    commits: async () => ({ items: [commit] }),\n    commit: async ({ hash }) => {\n      if (hash !== commit.hash)\n        throw Object.assign(new Error("Commit unavailable"), {\n          code: "NOT_FOUND",\n        });\n      return {\n        commit,\n        files: entries.map(({ name }) => ({\n          path: name,\n          status: "added" as const,\n        })),\n      };\n    },\n  } satisfies ArtifactsProps;\n}\n\nexport default function App() {\n  return <Artifacts {...starterLoaders()} defaultLocation={{ repo: "docs" }} />;\n}', 'import { useEffect, useState } from "react";\nimport { Artifacts, formatLocation, parseLocation, type ArtifactsLocation, type ArtifactsProps } from "./components/kumo/artifacts/artifacts";\n\nfunction starterLoaders() {\n  const files = new Map([\n    ["README.md", "# First repository\\n\\nOpen [config.json](config.json)."],\n    ["config.json", JSON.stringify({ theme: "light" }, null, 2)],\n  ]);\n  const commit = {\n    hash: "abc123456789",\n    message: "Add example configuration",\n    author: { name: "Sam", email: "sam@example.com" },\n    committedAt: "2026-12-01T12:00:00Z",\n  };\n  const entries = [...files.keys()].map((name) => ({\n    name,\n    type: "blob" as const,\n  }));\n  return {\n    repos: async ({ query }) => ({\n      items: [{ name: "docs" }].filter((row) =>\n        row.name.includes(query.toLowerCase()),\n      ),\n    }),\n    repo: async ({ repo }) => ({ name: repo, default_branch: "main" }),\n    refs: async () => ({\n      defaultBranch: "main",\n      branches: [{ name: "main", hash: commit.hash }],\n      tags: [],\n    }),\n    tree: async ({ path }) => (path ? [] : entries),\n    paths: async () => [...files.keys()],\n    file: async ({ path }) => {\n      const contents = files.get(path);\n      if (contents === undefined)\n        throw Object.assign(new Error("File unavailable"), {\n          code: "NOT_FOUND",\n        });\n      return { path, file: { contents } };\n    },\n    commits: async () => ({ items: [commit] }),\n    commit: async ({ hash }) => {\n      if (hash !== commit.hash)\n        throw Object.assign(new Error("Commit unavailable"), {\n          code: "NOT_FOUND",\n        });\n      return {\n        commit,\n        files: entries.map(({ name }) => ({\n          path: name,\n          status: "added" as const,\n        })),\n      };\n    },\n  } satisfies ArtifactsProps;\n}\n\nexport default function App() {\n  const [location, setLocation] = useState<ArtifactsLocation | null>(null);\n  const [message, setMessage] = useState("");\n  const [repos, setRepos] = useState([\n    { namespace: "alpha", name: "guides" },\n    { namespace: "beta", name: "docs" },\n  ]);\n  useEffect(() => {\n    const read = () => setLocation(parseLocation(window.location.hash));\n    read();\n    window.addEventListener("hashchange", read);\n    return () => window.removeEventListener("hashchange", read);\n  }, []);\n  return (\n    <>\n      <output>{message}</output>\n      <Artifacts\n        {...starterLoaders()}\n        namespace={["alpha", "beta"]}\n        repos={async ({ query }) => ({\n          items: repos.filter(({ name }) =>\n            name.toLowerCase().includes(query.toLowerCase()),\n          ),\n        })}\n        repo={async ({ namespace, repo }) => ({ name: repo, namespace })}\n        onForkRepo={async (name, source) => {\n          setMessage(`Forked ${source.repo} into ${name}`);\n          setRepos((rows) => [...rows, { name, namespace: source.namespace }]);\n          return { name };\n        }}\n        location={location}\n        getHref={(next) => `#${formatLocation(next)}`}\n        onLocationChange={(next, { replace }) => {\n          const hash = `#${formatLocation(next)}`;\n          if (replace) window.history.replaceState(null, "", hash);\n          else window.history.pushState(null, "", hash);\n          setLocation(next);\n        }}\n      />\n    </>\n  );\n}'], colors: ["text-kumo-default"], installCommand: "kumo add Artifacts", files: ["artifacts/artifacts.tsx", "artifacts/artifacts-actions.tsx", "artifacts/artifacts-authors.tsx", "artifacts/artifacts-code.tsx", "artifacts/artifacts-commits.tsx", "artifacts/artifacts-compare.tsx", "artifacts/artifacts-context.tsx", "artifacts/artifacts-data.ts", "artifacts/artifacts-diff.tsx", "artifacts/artifacts-file-glyphs.tsx", "artifacts/artifacts-file-icon.tsx", "artifacts/artifacts-file-tree.tsx", "artifacts/artifacts-files.tsx", "artifacts/artifacts-labels.tsx", "artifacts/artifacts-previews.tsx", "artifacts/artifacts-refs.ts", "artifacts/artifacts-repo-browser.tsx", "artifacts/artifacts-repo-list.tsx", "artifacts/artifacts-shared.tsx", "artifacts/artifacts-tokens.tsx", "artifacts/artifacts-types.ts", "artifacts/artifacts-utils.ts", "artifacts/file-tree-model.ts", "artifacts/file-tree.tsx"], dependencies: ["Badge", "Banner", "Breadcrumbs", "Button", "ClipboardText", "Combobox", "DropdownMenu", "Empty", "Input", "InputGroup", "LayerCard", "LayerDialog", "Link", "LinkButton", "Loader", "Popover", "SkeletonLine", "Table", "Tabs", "Toast", "buttonVariants", "useKumoToastManager"] }, DeleteResource: { name: "DeleteResource", type: "block", description: "DeleteResource component", importPath: "delete-resource/delete-resource", category: "Other", props: { size: { type: "enum", optional: true, values: ["sm", "base"], descriptions: { sm: "Small dialog for simple delete confirmations", base: "Default delete confirmation dialog size" }, default: "base" }, open: { type: "boolean", required: true, description: "Whether the dialog is open" }, resourceType: { type: "string", required: true, description: 'The type of resource being deleted (e.g., "Zone", "Worker", "KV Namespace")' }, resourceName: { type: "string", required: true, description: "The name of the specific resource being deleted" }, isDeleting: { type: "boolean", optional: true, description: "Whether the delete action is in progress" }, caseSensitive: { type: "boolean", optional: true, description: "Whether the confirmation input should be case-sensitive (default: true)" }, deleteButtonText: { type: "string", optional: true, description: 'Custom delete button text (defaults to "Delete {resourceType}")' }, className: { type: "string", optional: true, description: "Additional className for the dialog" }, errorMessage: { type: "string", optional: true, description: "Error message to display if the delete action fails" } }, examples: ['<>\n      <Button variant="destructive" onClick={() => setOpen(true)}>\n        Delete Zone\n      </Button>\n      <DeleteResource\n        open={open}\n        onOpenChange={setOpen}\n        resourceType="Zone"\n        resourceName="example.com"\n        onDelete={handleDelete}\n        isDeleting={isDeleting}\n      />\n    </>', '<>\n      <Button variant="destructive" onClick={() => setOpen(true)}>\n        Delete Worker\n      </Button>\n      <DeleteResource\n        open={open}\n        onOpenChange={setOpen}\n        resourceType="Worker"\n        resourceName="api-gateway-worker"\n        onDelete={handleDelete}\n        isDeleting={isDeleting}\n      />\n    </>', '<>\n      <Button variant="destructive" onClick={() => setOpen(true)}>\n        Delete Zone\n      </Button>\n      <DeleteResource\n        open={open}\n        onOpenChange={setOpen}\n        resourceType="Zone"\n        resourceName="example.com"\n        onDelete={handleDelete}\n        isDeleting={isDeleting}\n        errorMessage={errorMsg}\n      />\n    </>'], colors: ["bg-kumo-fill", "bg-kumo-tint", "border-kumo-line", "text-kumo-default", "text-kumo-subtle"], installCommand: "kumo add DeleteResource", files: ["delete-resource/delete-resource.tsx"], dependencies: ["Banner", "Button", "Dialog", "DialogClose", "DialogRoot", "DialogTitle", "Input"] }, PageHeader: { name: "PageHeader", type: "block", description: "PageHeader component", importPath: "page-header/page-header", category: "Layout", props: { spacing: { type: "enum", optional: true, values: ["compact", "base", "relaxed"], descriptions: { compact: "Compact spacing between header elements", base: "Default spacing between header elements", relaxed: "Relaxed spacing for more prominent headers" }, classes: { compact: "gap-1", base: "gap-2", relaxed: "gap-4" }, default: "base" }, breadcrumbs: { type: "ReactNode", optional: true }, title: { type: "string", optional: true }, description: { type: "string", optional: true }, tabs: { type: "TabsItem[]", optional: true }, defaultTab: { type: "string", optional: true }, className: { type: "string", optional: true }, children: { type: "ReactNode", optional: true } }, examples: ['<PageHeader\n      className="w-full"\n      breadcrumbs={\n        <Breadcrumbs>\n          <Breadcrumbs.Link icon={<HouseIcon size={16} />} href="#">\n            Workers & Pages\n          </Breadcrumbs.Link>\n          <Breadcrumbs.Separator />\n          <Breadcrumbs.Current>cloudflare-dev-platform</Breadcrumbs.Current>\n        </Breadcrumbs>\n      }\n      tabs={[\n        { label: "Overview", value: "overview" },\n        { label: "Metrics", value: "metrics" },\n        { label: "Deployments", value: "deployments" },\n        { label: "Bindings", value: "bindings" },\n        { label: "Observability", value: "observability" },\n        { label: "Settings", value: "settings" },\n      ]}\n      defaultTab="overview"\n      onValueChange={(v) => console.log(v)}\n    >\n      <Button icon={<CodeIcon />} className="h-8">\n        Edit code\n      </Button>\n      <Button icon={<GlobeIcon />} variant="primary" className="h-8">\n        Visit\n      </Button>\n    </PageHeader>', '<PageHeader\n      breadcrumbs={\n        <Breadcrumbs>\n          <Breadcrumbs.Link href="#">Home</Breadcrumbs.Link>\n          <Breadcrumbs.Separator />\n          <Breadcrumbs.Current>Dashboard</Breadcrumbs.Current>\n        </Breadcrumbs>\n      }\n    />', '<PageHeader\n      breadcrumbs={\n        <Breadcrumbs>\n          <Breadcrumbs.Link icon={<HouseIcon size={16} />} href="#">\n            Home\n          </Breadcrumbs.Link>\n          <Breadcrumbs.Separator />\n          <Breadcrumbs.Current icon={<GearIcon size={16} />}>\n            Settings\n          </Breadcrumbs.Current>\n        </Breadcrumbs>\n      }\n    />', '<PageHeader\n      breadcrumbs={\n        <Breadcrumbs>\n          <Breadcrumbs.Link href="#">Home</Breadcrumbs.Link>\n          <Breadcrumbs.Separator />\n          <Breadcrumbs.Current>Settings</Breadcrumbs.Current>\n        </Breadcrumbs>\n      }\n      tabs={[\n        { label: "General", value: "general" },\n        { label: "Security", value: "security" },\n        { label: "Notifications", value: "notifications" },\n      ]}\n      defaultTab="general"\n    />', '<PageHeader\n      breadcrumbs={\n        <Breadcrumbs>\n          <Breadcrumbs.Link href="#">Home</Breadcrumbs.Link>\n          <Breadcrumbs.Separator />\n          <Breadcrumbs.Link href="#">Projects</Breadcrumbs.Link>\n          <Breadcrumbs.Separator />\n          <Breadcrumbs.Current>My Project</Breadcrumbs.Current>\n        </Breadcrumbs>\n      }\n      tabs={[\n        { label: "Overview", value: "overview" },\n        { label: "Settings", value: "settings" },\n      ]}\n      defaultTab="overview"\n    >\n      <Button variant="primary" size="base">\n        Deploy\n      </Button>\n    </PageHeader>', '<PageHeader\n      breadcrumbs={\n        <Breadcrumbs>\n          <Breadcrumbs.Link href="#">Home</Breadcrumbs.Link>\n          <Breadcrumbs.Separator />\n          <Breadcrumbs.Link href="#">Products</Breadcrumbs.Link>\n          <Breadcrumbs.Separator />\n          <Breadcrumbs.Current>Page title</Breadcrumbs.Current>\n        </Breadcrumbs>\n      }\n      title="Page title"\n    />', '<PageHeader\n      breadcrumbs={\n        <Breadcrumbs>\n          <Breadcrumbs.Link href="#">Home</Breadcrumbs.Link>\n          <Breadcrumbs.Separator />\n          <Breadcrumbs.Link href="#">Products</Breadcrumbs.Link>\n          <Breadcrumbs.Separator />\n          <Breadcrumbs.Current>Page title</Breadcrumbs.Current>\n        </Breadcrumbs>\n      }\n      title="Page title"\n      description="Action-led, value-oriented description of what this page does. Optional second sentence with use cases or prerequisites."\n    />', '<PageHeader\n      breadcrumbs={\n        <Breadcrumbs>\n          <Breadcrumbs.Link href="#">Home</Breadcrumbs.Link>\n          <Breadcrumbs.Separator />\n          <Breadcrumbs.Link href="#">Products</Breadcrumbs.Link>\n          <Breadcrumbs.Separator />\n          <Breadcrumbs.Current>Page title</Breadcrumbs.Current>\n        </Breadcrumbs>\n      }\n      title="Page title"\n      description="Action-led, value-oriented description of what this page does."\n      tabs={[\n        { label: "Overview", value: "overview" },\n        { label: "Analytics", value: "analytics" },\n        { label: "Settings", value: "settings" },\n      ]}\n      defaultTab="overview"\n    >\n      <Button variant="outline" size="sm">\n        Export\n      </Button>\n      <Button variant="primary" size="sm" icon={<PlusIcon size={16} />}>\n        New Item\n      </Button>\n    </PageHeader>'], colors: ["border-kumo-line", "text-kumo-default", "text-kumo-subtle"], installCommand: "kumo add PageHeader", files: ["page-header/page-header.tsx"], dependencies: ["Tabs"] }, ResourceListPage: { name: "ResourceListPage", type: "block", description: "ResourceListPage - A layout component for resource list pages", importPath: "resource-list/resource-list", category: "Layout", props: { title: { type: "string", optional: true }, description: { type: "string", optional: true }, icon: { type: "ReactNode", optional: true }, usage: { type: "ReactNode", optional: true }, additionalContent: { type: "ReactNode", optional: true }, children: { type: "ReactNode", optional: true }, className: { type: "string", optional: true } }, examples: ['<ResourceListPage\n      title="Databases"\n      description="Manage your database instances and configurations"\n      icon={<DatabaseIcon size={32} className="text-kumo-subtle" />}\n    >\n      <Surface className="p-6">\n        <p>Main content area - your resource list would go here</p>\n      </Surface>\n    </ResourceListPage>', `<ResourceListPage
      title="API Keys"
      description="Create and manage API keys for your applications"
      usage={
        <Surface className="p-4">
          <h3 className="mb-2 font-semibold">Quick Start</h3>
          <p className="mb-3 text-sm text-kumo-subtle">
            Generate an API key to authenticate your requests
          </p>
          <Code
            className="overflow-x-auto"
            lang="bash"
            code='curl -H "Authorization: Bearer YOUR_API_KEY" https://api.example.com'
          />
        </Surface>
      }
    >
      <Surface className="p-6">
        <p>API keys list would appear here</p>
      </Surface>
    </ResourceListPage>`, `<ResourceListPage
      title="KV Namespaces"
      description="Store key-value data globally with low-latency access"
      icon={<DatabaseIcon size={32} className="text-kumo-subtle" />}
      usage={
        <Surface className="p-4">
          <h3 className="mb-2 font-semibold">Usage Example</h3>
          <Code
            className="overflow-x-auto"
            lang="ts"
            code={\`// Read from KV
const value = await KV.get('key');

// Write to KV
await KV.put('key', 'value');\`}
          />
        </Surface>
      }
      additionalContent={
        <Surface className="p-4">
          <h3 className="mb-2 font-semibold">Learn More</h3>
          <p className="text-sm text-kumo-subtle">
            Check out our documentation to learn more about KV storage.
          </p>
        </Surface>
      }
    >
      <div className="space-y-4">
        <Surface className="p-6">
          <h4 className="mb-2 truncate font-semibold">production-kv</h4>
          <p className="text-sm text-kumo-subtle">Created 2 days ago</p>
        </Surface>
        <Surface className="p-6">
          <h4 className="mb-2 truncate font-semibold">staging-kv</h4>
          <p className="text-sm text-kumo-subtle">Created 1 week ago</p>
        </Surface>
      </div>
    </ResourceListPage>`], colors: ["bg-kumo-overlay", "text-kumo-subtle"], installCommand: "kumo add ResourceListPage", files: ["resource-list/resource-list.tsx"], dependencies: [] } }, search: { byCategory: { Input: ["Autocomplete", "Checkbox", "Combobox", "DatePicker", "DateRangePicker", "Field", "Input", "InputGroup", "Label", "Radio", "Select", "SensitiveInput", "Slider", "Switch", "TagInput"], Display: ["Badge", "Breadcrumbs", "CloudflareLogo", "Code", "Collapsible", "Empty", "LayerCard", "Meter", "Table", "Text", "Artifacts"], Feedback: ["Banner", "Loader", "Toasty"], "Data Visualization": ["BubbleMap", "Chart", "ChoroplethMap", "GlobeMap", "SankeyChart", "TimeseriesChart"], Action: ["Button", "ButtonGroup", "ClipboardText", "InlineCopyText", "Toolbar"], Navigation: ["CommandPalette", "Link", "MenuBar", "Pagination", "Sidebar", "TableOfContents", "Tabs"], Overlay: ["Dialog", "DropdownMenu", "LayerDialog", "Popover", "Tooltip"], Layout: ["Grid", "Surface", "PageHeader", "ResourceListPage"], Other: ["DeleteResource"] }, byName: ["Artifacts", "Autocomplete", "Badge", "Banner", "Breadcrumbs", "BubbleMap", "Button", "ButtonGroup", "Chart", "Checkbox", "ChoroplethMap", "ClipboardText", "CloudflareLogo", "Code", "Collapsible", "Combobox", "CommandPalette", "DatePicker", "DateRangePicker", "DeleteResource", "Dialog", "DropdownMenu", "Empty", "Field", "GlobeMap", "Grid", "InlineCopyText", "Input", "InputGroup", "Label", "LayerCard", "LayerDialog", "Link", "Loader", "MenuBar", "Meter", "PageHeader", "Pagination", "Popover", "Radio", "ResourceListPage", "SankeyChart", "Select", "SensitiveInput", "Sidebar", "Slider", "Surface", "Switch", "Table", "TableOfContents", "Tabs", "TagInput", "Text", "TimeseriesChart", "Toasty", "Toolbar", "Tooltip"], byType: { component: ["Autocomplete", "Badge", "Banner", "Breadcrumbs", "BubbleMap", "Button", "ButtonGroup", "Chart", "Checkbox", "ChoroplethMap", "ClipboardText", "CloudflareLogo", "Code", "Collapsible", "Combobox", "CommandPalette", "DatePicker", "DateRangePicker", "Dialog", "DropdownMenu", "Empty", "Field", "GlobeMap", "Grid", "InlineCopyText", "Input", "InputGroup", "Label", "LayerCard", "LayerDialog", "Link", "Loader", "MenuBar", "Meter", "Pagination", "Popover", "Radio", "SankeyChart", "Select", "SensitiveInput", "Sidebar", "Slider", "Surface", "Switch", "Table", "TableOfContents", "Tabs", "TagInput", "Text", "TimeseriesChart", "Toasty", "Toolbar", "Tooltip"], block: ["Artifacts", "DeleteResource", "PageHeader", "ResourceListPage"] } } };

  // src/generators/badge.ts
  var badgeComponent = component_registry_default.components.Badge;
  var badgeProps = badgeComponent.props;
  var variantProp = badgeProps.variant;
  var BADGE_BASE_STYLES = badgeComponent.baseStyles;
  async function createBadgeComponent(variant) {
    const classes = variantProp.classes[variant] || "";
    const description = variantProp.descriptions[variant] || "";
    const baseStyles = parseTailwindClasses(BADGE_BASE_STYLES);
    const variantStyles = parseTailwindClasses(classes);
    const component = figma.createComponent();
    component.name = "variant=" + variant;
    component.description = description;
    component.layoutMode = "HORIZONTAL";
    component.primaryAxisAlignItems = "CENTER";
    component.counterAxisAlignItems = "CENTER";
    if (baseStyles.paddingX !== void 0) {
      component.paddingLeft = baseStyles.paddingX;
      component.paddingRight = baseStyles.paddingX;
    } else {
      logWarn("Badge: paddingX not found in baseStyles, using fallback 8");
      component.paddingLeft = 8;
      component.paddingRight = 8;
    }
    if (baseStyles.paddingY !== void 0) {
      component.paddingTop = baseStyles.paddingY;
      component.paddingBottom = baseStyles.paddingY;
    } else {
      logWarn("Badge: paddingY not found in baseStyles, using fallback 2");
      component.paddingTop = 2;
      component.paddingBottom = 2;
    }
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "AUTO";
    if (baseStyles.borderRadius !== void 0) {
      component.cornerRadius = baseStyles.borderRadius;
    } else {
      logWarn("Badge: borderRadius not found in baseStyles, using fallback 9999");
      component.cornerRadius = 9999;
    }
    if (variantStyles.fillVariable) {
      bindFillToVariableWithOpacity(component, variantStyles.fillVariable);
    } else {
      component.fills = [];
    }
    if (variantStyles.hasBorder && variantStyles.strokeVariable) {
      const strokeVar = getVariableByName(variantStyles.strokeVariable);
      if (strokeVar) {
        let strokeWeight;
        if (variantStyles.strokeWeight !== void 0) {
          strokeWeight = variantStyles.strokeWeight;
        } else {
          logWarn(
            "Badge: strokeWeight not found in variantStyles, using fallback 1"
          );
          strokeWeight = 1;
        }
        bindStrokeToVariable(component, strokeVar.id, strokeWeight);
        if (variantStyles.borderStyle === "dashed") {
          if (variantStyles.dashPattern !== void 0) {
            component.dashPattern = variantStyles.dashPattern;
          } else {
            logWarn(
              "Badge: dashPattern not found in variantStyles, using centralized DASH_PATTERN.standard"
            );
            component.dashPattern = [...DASH_PATTERN.standard];
          }
        }
      }
    }
    let fontSize;
    if (baseStyles.fontSize !== void 0) {
      fontSize = baseStyles.fontSize;
    } else {
      logWarn("Badge: fontSize not found in baseStyles, using fallback 12");
      fontSize = 12;
    }
    let fontWeight;
    if (baseStyles.fontWeight !== void 0) {
      fontWeight = baseStyles.fontWeight;
    } else {
      logWarn("Badge: fontWeight not found in baseStyles, using fallback 500");
      fontWeight = 500;
    }
    const textNode = await createTextNode("Badge", fontSize, fontWeight);
    textNode.name = "Label";
    if (variantStyles.isWhiteText) {
      setWhiteTextColor(textNode);
    } else if (variantStyles.textVariable) {
      const textVar = getVariableByName(variantStyles.textVariable);
      if (textVar) {
        bindTextColorToVariable(textNode, textVar.id);
      }
    }
    component.appendChild(textNode);
    return component;
  }
  async function generateBadgeComponents(startY) {
    if (startY === void 0) startY = 100;
    const variants = variantProp.values;
    const components = [];
    const rowLabels = [];
    const rowGap = GRID_LAYOUT.rowGap.medium;
    const labelColumnWidth = GRID_LAYOUT.labelColumnWidth.medium;
    let currentY = 0;
    for (let i = 0; i < variants.length; i++) {
      const variant = variants[i];
      const component = await createBadgeComponent(variant);
      rowLabels.push({ y: currentY, text: "variant=" + variant });
      component.x = labelColumnWidth;
      component.y = currentY;
      currentY += component.height + rowGap;
      components.push(component);
    }
    const componentSet = figma.combineAsVariants(components, figma.currentPage);
    componentSet.name = "Badge";
    componentSet.description = "Badge component with variant styles";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height;
    const contentYOffset = SECTION_TITLE.height;
    const lightSection = createModeSection(figma.currentPage, "Badge", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    const darkSection = createModeSection(figma.currentPage, "Badge", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + contentYOffset;
    for (const label of rowLabels) {
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.sm
        // Small offset to vertically center with badge
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (const component of components) {
      const instance = component.createInstance();
      instance.x = component.x + SECTION_PADDING + labelColumnWidth;
      instance.y = component.y + SECTION_PADDING + contentYOffset;
      darkSection.frame.appendChild(instance);
    }
    for (const label of rowLabels) {
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.sm
      );
      darkSection.frame.appendChild(labelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2 + contentYOffset;
    lightSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    darkSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logInfo(
      "\u2705 Generated Badge ComponentSet with " + variants.length + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }

  // src/generated/phosphor-icons.json
  var phosphor_icons_default = [
    {
      id: "ph-plus",
      viewBox: "0 0 256 256",
      content: '<path d="M224,128a8,8,0,0,1-8,8H136v80a8,8,0,0,1-16,0V136H40a8,8,0,0,1,0-16h80V40a8,8,0,0,1,16,0v80h80A8,8,0,0,1,224,128Z"/>'
    },
    {
      id: "ph-arrows-clockwise",
      viewBox: "0 0 256 256",
      content: '<path d="M224,48V96a8,8,0,0,1-8,8H168a8,8,0,0,1,0-16h28.69L182.06,73.37a79.56,79.56,0,0,0-56.13-23.43h-.45A79.52,79.52,0,0,0,69.59,72.71,8,8,0,0,1,58.41,61.27a96,96,0,0,1,135,.79L208,76.69V48a8,8,0,0,1,16,0ZM186.41,183.29a80,80,0,0,1-112.47-.66L59.31,168H88a8,8,0,0,0,0-16H40a8,8,0,0,0-8,8v48a8,8,0,0,0,16,0V179.31l14.63,14.63A95.43,95.43,0,0,0,130,222.06h.53a95.36,95.36,0,0,0,67.07-27.33,8,8,0,0,0-11.18-11.44Z"/>'
    },
    {
      id: "ph-check",
      viewBox: "0 0 256 256",
      content: '<path d="M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z"/>'
    },
    {
      id: "ph-minus",
      viewBox: "0 0 256 256",
      content: '<path d="M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128Z"/>'
    },
    {
      id: "ph-arrow-right",
      viewBox: "0 0 256 256",
      content: '<path d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z"/>'
    },
    {
      id: "ph-caret-down",
      viewBox: "0 0 256 256",
      content: '<path d="M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z"/>'
    },
    {
      id: "ph-caret-up",
      viewBox: "0 0 256 256",
      content: '<path d="M213.66,165.66a8,8,0,0,1-11.32,0L128,91.31,53.66,165.66a8,8,0,0,1-11.32-11.32l80-80a8,8,0,0,1,11.32,0l80,80A8,8,0,0,1,213.66,165.66Z"/>'
    },
    {
      id: "ph-caret-left",
      viewBox: "0 0 256 256",
      content: '<path d="M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z"/>'
    },
    {
      id: "ph-caret-right",
      viewBox: "0 0 256 256",
      content: '<path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z"/>'
    },
    {
      id: "ph-caret-double-left",
      viewBox: "0 0 256 256",
      content: '<path d="M205.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L131.31,128ZM51.31,128l74.35-74.34a8,8,0,0,0-11.32-11.32l-80,80a8,8,0,0,0,0,11.32l80,80a8,8,0,0,0,11.32-11.32Z"/>'
    },
    {
      id: "ph-caret-double-right",
      viewBox: "0 0 256 256",
      content: '<path d="M141.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L124.69,128,50.34,53.66A8,8,0,0,1,61.66,42.34l80,80A8,8,0,0,1,141.66,133.66Zm80-11.32-80-80a8,8,0,0,0-11.32,11.32L204.69,128l-74.35,74.34a8,8,0,0,0,11.32,11.32l80-80A8,8,0,0,0,221.66,122.34Z"/>'
    },
    {
      id: "ph-caret-up-down",
      viewBox: "0 0 256 256",
      content: '<path d="M181.66,170.34a8,8,0,0,1,0,11.32l-48,48a8,8,0,0,1-11.32,0l-48-48a8,8,0,0,1,11.32-11.32L128,212.69l42.34-42.35A8,8,0,0,1,181.66,170.34Zm-96-84.68L128,43.31l42.34,42.35a8,8,0,0,0,11.32-11.32l-48-48a8,8,0,0,0-11.32,0l-48,48A8,8,0,0,0,85.66,85.66Z"/>'
    },
    {
      id: "ph-x",
      viewBox: "0 0 256 256",
      content: '<path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"/>'
    },
    {
      id: "ph-eye",
      viewBox: "0 0 256 256",
      content: '<path d="M247.31,124.76c-.35-.79-8.82-19.58-27.65-38.41C194.57,61.26,162.88,48,128,48S61.43,61.26,36.34,86.35C17.51,105.18,9,124,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208s66.57-13.26,91.66-38.34c18.83-18.83,27.3-37.61,27.65-38.4A8,8,0,0,0,247.31,124.76ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.47,133.47,0,0,1,25,128,133.33,133.33,0,0,1,48.07,97.25C70.33,75.19,97.22,64,128,64s57.67,11.19,79.93,33.25A133.46,133.46,0,0,1,231.05,128C223.84,141.46,192.43,192,128,192Zm0-112a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Z"/>'
    },
    {
      id: "ph-eye-slash",
      viewBox: "0 0 256 256",
      content: '<path d="M53.92,34.62A8,8,0,1,0,42.08,45.38L61.32,66.55C25,88.84,9.38,123.2,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208a127.11,127.11,0,0,0,52.07-10.83l22,24.21a8,8,0,1,0,11.84-10.76Zm47.33,75.84,41.67,45.85a32,32,0,0,1-41.67-45.85ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.16,133.16,0,0,1,25,128c4.69-8.79,19.66-33.39,47.35-49.38l18,19.75a48,48,0,0,0,63.66,70l14.73,16.2A112,112,0,0,1,128,192Zm6-95.43a8,8,0,0,1,3-15.72,48.16,48.16,0,0,1,38.77,42.64,8,8,0,0,1-7.22,8.71,6.39,6.39,0,0,1-.75,0,8,8,0,0,1-8-7.26A32.09,32.09,0,0,0,134,96.57Zm113.28,34.69c-.42.94-10.55,23.37-33.36,43.8a8,8,0,1,1-10.67-11.92A132.77,132.77,0,0,0,231.05,128a133.15,133.15,0,0,0-23.12-30.77C185.67,75.19,158.78,64,128,64a118.37,118.37,0,0,0-19.36,1.57A8,8,0,1,1,106,49.79,134,134,0,0,1,128,48c34.88,0,66.57,13.26,91.66,38.35,18.83,18.83,27.3,37.62,27.65,38.41A8,8,0,0,1,247.31,131.26Z"/>'
    },
    {
      id: "ph-clipboard",
      viewBox: "0 0 256 256",
      content: '<path d="M200,32H163.74a47.92,47.92,0,0,0-71.48,0H56A16,16,0,0,0,40,48V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V48A16,16,0,0,0,200,32Zm-72,0a32,32,0,0,1,32,32H96A32,32,0,0,1,128,32Zm72,184H56V48H82.75A47.93,47.93,0,0,0,80,64v8a8,8,0,0,0,8,8h80a8,8,0,0,0,8-8V64a47.93,47.93,0,0,0-2.75-16H200Z"/>'
    },
    {
      id: "ph-copy",
      viewBox: "0 0 256 256",
      content: '<path d="M216,32H88a8,8,0,0,0-8,8V80H40a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H168a8,8,0,0,0,8-8V176h40a8,8,0,0,0,8-8V40A8,8,0,0,0,216,32ZM160,208H48V96H160Zm48-48H176V88a8,8,0,0,0-8-8H96V48H208Z"/>'
    },
    {
      id: "ph-trash",
      viewBox: "0 0 256 256",
      content: '<path d="M216,48H176V40a24,24,0,0,0-24-24H104A24,24,0,0,0,80,40v8H40a8,8,0,0,0,0,16h8V208a16,16,0,0,0,16,16H192a16,16,0,0,0,16-16V64h8a8,8,0,0,0,0-16ZM96,40a8,8,0,0,1,8-8h48a8,8,0,0,1,8,8v8H96Zm96,168H64V64H192ZM112,104v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Zm48,0v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Z"/>'
    },
    {
      id: "ph-pencil",
      viewBox: "0 0 256 256",
      content: '<path d="M227.31,73.37,182.63,28.68a16,16,0,0,0-22.63,0L36.69,152A15.86,15.86,0,0,0,32,163.31V208a16,16,0,0,0,16,16H92.69A15.86,15.86,0,0,0,104,219.31L227.31,96a16,16,0,0,0,0-22.63ZM51.31,160,136,75.31,152.69,92,68,176.68ZM48,179.31,76.69,208H48Zm48,25.38L79.31,188,164,103.31,180.69,120Zm96-96L147.31,64l24-24L216,84.68Z"/>'
    },
    {
      id: "ph-download",
      viewBox: "0 0 256 256",
      content: '<path d="M240,136v64a16,16,0,0,1-16,16H32a16,16,0,0,1-16-16V136a16,16,0,0,1,16-16H72a8,8,0,0,1,0,16H32v64H224V136H184a8,8,0,0,1,0-16h40A16,16,0,0,1,240,136Zm-117.66-2.34a8,8,0,0,0,11.32,0l48-48a8,8,0,0,0-11.32-11.32L136,108.69V24a8,8,0,0,0-16,0v84.69L85.66,74.34A8,8,0,0,0,74.34,85.66ZM200,168a12,12,0,1,0-12,12A12,12,0,0,0,200,168Z"/>'
    },
    {
      id: "ph-share",
      viewBox: "0 0 256 256",
      content: '<path d="M229.66,109.66l-48,48a8,8,0,0,1-11.32-11.32L204.69,112H165a88,88,0,0,0-85.23,66,8,8,0,0,1-15.5-4A103.94,103.94,0,0,1,165,96h39.71L170.34,61.66a8,8,0,0,1,11.32-11.32l48,48A8,8,0,0,1,229.66,109.66ZM192,208H40V88a8,8,0,0,0-16,0V216a8,8,0,0,0,8,8H192a8,8,0,0,0,0-16Z"/>'
    },
    {
      id: "ph-sign-out",
      viewBox: "0 0 256 256",
      content: '<path d="M120,216a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V40a8,8,0,0,1,8-8h64a8,8,0,0,1,0,16H56V208h56A8,8,0,0,1,120,216Zm109.66-93.66-40-40a8,8,0,0,0-11.32,11.32L204.69,120H112a8,8,0,0,0,0,16h92.69l-26.35,26.34a8,8,0,0,0,11.32,11.32l40-40A8,8,0,0,0,229.66,122.34Z"/>'
    },
    {
      id: "ph-user",
      viewBox: "0 0 256 256",
      content: '<path d="M230.92,212c-15.23-26.33-38.7-45.21-66.09-54.16a72,72,0,1,0-73.66,0C63.78,166.78,40.31,185.66,25.08,212a8,8,0,1,0,13.85,8c18.84-32.56,52.14-52,89.07-52s70.23,19.44,89.07,52a8,8,0,1,0,13.85-8ZM72,96a56,56,0,1,1,56,56A56.06,56.06,0,0,1,72,96Z"/>'
    },
    {
      id: "ph-gear",
      viewBox: "0 0 256 256",
      content: '<path d="M128,80a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Zm88-29.84q.06-2.16,0-4.32l14.92-18.64a8,8,0,0,0,1.48-7.06,107.21,107.21,0,0,0-10.88-26.25,8,8,0,0,0-6-3.93l-23.72-2.64q-1.48-1.56-3-3L186,40.54a8,8,0,0,0-3.94-6,107.71,107.71,0,0,0-26.25-10.87,8,8,0,0,0-7.06,1.49L130.16,40Q128,40,125.84,40L107.2,25.11a8,8,0,0,0-7.06-1.48A107.6,107.6,0,0,0,73.89,34.51a8,8,0,0,0-3.93,6L67.32,64.27q-1.56,1.49-3,3L40.54,70a8,8,0,0,0-6,3.94,107.71,107.71,0,0,0-10.87,26.25,8,8,0,0,0,1.49,7.06L40,125.84Q40,128,40,130.16L25.11,148.8a8,8,0,0,0-1.48,7.06,107.21,107.21,0,0,0,10.88,26.25,8,8,0,0,0,6,3.93l23.72,2.64q1.49,1.56,3,3L70,215.46a8,8,0,0,0,3.94,6,107.71,107.71,0,0,0,26.25,10.87,8,8,0,0,0,7.06-1.49L125.84,216q2.16.06,4.32,0l18.64,14.92a8,8,0,0,0,7.06,1.48,107.21,107.21,0,0,0,26.25-10.88,8,8,0,0,0,3.93-6l2.64-23.72q1.56-1.48,3-3L215.46,186a8,8,0,0,0,6-3.94,107.71,107.71,0,0,0,10.87-26.25,8,8,0,0,0-1.49-7.06Zm-16.1-6.5a73.93,73.93,0,0,1,0,8.68,8,8,0,0,0,1.74,5.48l14.19,17.73a91.57,91.57,0,0,1-6.23,15L187,173.11a8,8,0,0,0-5.1,2.64,74.11,74.11,0,0,1-6.14,6.14,8,8,0,0,0-2.64,5.1l-2.51,22.58a91.32,91.32,0,0,1-15,6.23l-17.74-14.19a8,8,0,0,0-5-1.75h-.48a73.93,73.93,0,0,1-8.68,0,8,8,0,0,0-5.48,1.74L100.45,215.8a91.57,91.57,0,0,1-15-6.23L82.89,187a8,8,0,0,0-2.64-5.1,74.11,74.11,0,0,1-6.14-6.14,8,8,0,0,0-5.1-2.64L46.43,170.6a91.32,91.32,0,0,1-6.23-15l14.19-17.74a8,8,0,0,0,1.74-5.48,73.93,73.93,0,0,1,0-8.68,8,8,0,0,0-1.74-5.48L40.2,100.45a91.57,91.57,0,0,1,6.23-15L69,82.89a8,8,0,0,0,5.1-2.64,74.11,74.11,0,0,1,6.14-6.14A8,8,0,0,0,82.89,69L85.4,46.43a91.32,91.32,0,0,1,15-6.23l17.74,14.19a8,8,0,0,0,5.48,1.74,73.93,73.93,0,0,1,8.68,0,8,8,0,0,0,5.48-1.74L155.55,40.2a91.57,91.57,0,0,1,15,6.23L173.11,69a8,8,0,0,0,2.64,5.1,74.11,74.11,0,0,1,6.14,6.14,8,8,0,0,0,5.1,2.64l22.58,2.51a91.32,91.32,0,0,1,6.23,15l-14.19,17.74A8,8,0,0,0,199.87,123.66Z"/>'
    },
    {
      id: "ph-info",
      viewBox: "0 0 256 256",
      content: '<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm16-40a8,8,0,0,1-8,8,16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40A8,8,0,0,1,144,176ZM112,84a12,12,0,1,1,12,12A12,12,0,0,1,112,84Z"/>'
    },
    {
      id: "ph-warning",
      viewBox: "0 0 256 256",
      content: '<path d="M236.8,188.09,149.35,36.22h0a24.76,24.76,0,0,0-42.7,0L19.2,188.09a23.51,23.51,0,0,0,0,23.72A24.35,24.35,0,0,0,40.55,224h174.9a24.35,24.35,0,0,0,21.33-12.19A23.51,23.51,0,0,0,236.8,188.09ZM222.93,203.8a8.5,8.5,0,0,1-7.48,4.2H40.55a8.5,8.5,0,0,1-7.48-4.2,7.59,7.59,0,0,1,0-7.72L120.52,44.21a8.75,8.75,0,0,1,15,0l87.45,151.87A7.59,7.59,0,0,1,222.93,203.8ZM120,144V104a8,8,0,0,1,16,0v40a8,8,0,0,1-16,0Zm20,36a12,12,0,1,1-12-12A12,12,0,0,1,140,180Z"/>'
    },
    {
      id: "ph-magnifying-glass",
      viewBox: "0 0 256 256",
      content: '<path d="M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z"/>'
    },
    {
      id: "ph-house",
      viewBox: "0 0 256 256",
      content: '<path d="M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V160h32v56a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z"/>'
    },
    {
      id: "ph-bell",
      viewBox: "0 0 256 256",
      content: '<path d="M221.8,175.94C216.25,166.38,208,139.33,208,104a80,80,0,1,0-160,0c0,35.34-8.26,62.38-13.81,71.94A16,16,0,0,0,48,200H88.81a40,40,0,0,0,78.38,0H208a16,16,0,0,0,13.8-24.06ZM128,216a24,24,0,0,1-22.62-16h45.24A24,24,0,0,1,128,216ZM48,184c7.7-13.24,16-43.92,16-80a64,64,0,1,1,128,0c0,36.05,8.28,66.73,16,80Z"/>'
    },
    {
      id: "ph-database",
      viewBox: "0 0 256 256",
      content: '<path d="M128,24C74.17,24,32,48.6,32,80v96c0,31.4,42.17,56,96,56s96-24.6,96-56V80C224,48.6,181.83,24,128,24Zm80,104c0,9.62-7.88,19.43-21.61,26.92C170.93,163.35,150.19,168,128,168s-42.93-4.65-58.39-13.08C55.88,147.43,48,137.62,48,128V111.36c17.06,15,46.23,24.64,80,24.64s62.94-9.68,80-24.64ZM69.61,53.08C85.07,44.65,105.81,40,128,40s42.93,4.65,58.39,13.08C200.12,60.57,208,70.38,208,80s-7.88,19.43-21.61,26.92C170.93,115.35,150.19,120,128,120s-42.93-4.65-58.39-13.08C55.88,99.43,48,89.62,48,80S55.88,60.57,69.61,53.08ZM186.39,202.92C170.93,211.35,150.19,216,128,216s-42.93-4.65-58.39-13.08C55.88,195.43,48,185.62,48,176V159.36c17.06,15,46.23,24.64,80,24.64s62.94-9.68,80-24.64V176C208,185.62,200.12,195.43,186.39,202.92Z"/>'
    },
    {
      id: "ph-globe-hemisphere-west",
      viewBox: "0 0 256 256",
      content: '<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm88,104a87.62,87.62,0,0,1-6.4,32.94l-44.7-27.49a15.92,15.92,0,0,0-6.24-2.23l-22.82-3.08a16.11,16.11,0,0,0-16,7.86h-8.72l-3.8-7.86a15.91,15.91,0,0,0-11-8.67l-8-1.73L96.14,104h16.71a16.06,16.06,0,0,0,7.73-2l12.25-6.76a16.62,16.62,0,0,0,3-2.14l26.91-24.34A15.93,15.93,0,0,0,166,49.1l-.36-.65A88.11,88.11,0,0,1,216,128ZM143.31,41.34,152,56.9,125.09,81.24,112.85,88H96.14a16,16,0,0,0-13.88,8l-8.73,15.23L63.38,84.19,74.32,58.32a87.87,87.87,0,0,1,69-17ZM40,128a87.53,87.53,0,0,1,8.54-37.8l11.34,30.27a16,16,0,0,0,11.62,10l21.43,4.61L96.74,143a16.09,16.09,0,0,0,14.4,9h1.48l-7.23,16.23a16,16,0,0,0,2.86,17.37l.14.14L128,205.94l-1.94,10A88.11,88.11,0,0,1,40,128Zm102.58,86.78,1.13-5.81a16.09,16.09,0,0,0-4-13.9,1.85,1.85,0,0,1-.14-.14L120,174.74,133.7,144l22.82,3.08,45.72,28.12A88.18,88.18,0,0,1,142.58,214.78Z"/>'
    }
  ];

  // src/generators/icon-utils.ts
  var ICON_MAP = new Map(
    phosphor_icons_default.map((icon) => [icon.id, icon])
  );
  var PLACEHOLDER_CORNER_RADIUS_MULTIPLIER = 0.2;
  var ICON_SIZE_MAP = {
    xs: FALLBACK_VALUES.iconSize.xs,
    // size-3 = 12px
    sm: FALLBACK_VALUES.iconSize.sm,
    // size-4 = 16px
    base: FALLBACK_VALUES.iconSize.base,
    // size-5 = 20px
    lg: FALLBACK_VALUES.iconSize.base
    // size-5 = 20px
  };
  var DEFAULT_ICONS = {
    /** Plus icon for add buttons */
    plus: "ph-plus",
    /** Refresh/arrows clockwise for refresh button */
    refresh: "ph-arrows-clockwise",
    /** Check icon for checkboxes */
    check: "ph-check",
    /** Minus icon for indeterminate checkbox */
    minus: "ph-minus",
    /** Arrow right for link buttons */
    arrowRight: "ph-arrow-right"
  };
  function createIconInstance(iconId, size) {
    const iconData = ICON_MAP.get(iconId);
    if (!iconData) {
      console.warn(`Icon not found: ${iconId}. Using placeholder.`);
      return createPlaceholderIcon(size);
    }
    const svgString = `<svg viewBox="${iconData.viewBox}" xmlns="http://www.w3.org/2000/svg">${iconData.content}</svg>`;
    try {
      const svgNode = figma.createNodeFromSvg(svgString);
      svgNode.name = iconId;
      svgNode.resize(size, size);
      svgNode.constraints = {
        horizontal: "SCALE",
        vertical: "SCALE"
      };
      if ("children" in svgNode) {
        const applyScaleConstraints = (node) => {
          if ("constraints" in node) {
            node.constraints = {
              horizontal: "SCALE",
              vertical: "SCALE"
            };
          }
          if ("children" in node && Array.isArray(node.children)) {
            for (const child of node.children) {
              applyScaleConstraints(child);
            }
          }
        };
        applyScaleConstraints(svgNode);
      }
      return svgNode;
    } catch (error) {
      console.error(`Failed to create icon ${iconId}:`, error);
      return createPlaceholderIcon(size);
    }
  }
  function createPlaceholderIcon(size) {
    const frame = figma.createFrame();
    frame.name = "Placeholder Icon";
    frame.resize(size, size);
    frame.fills = [];
    const rect = figma.createRectangle();
    rect.resize(size, size);
    rect.x = 0;
    rect.y = 0;
    rect.cornerRadius = size * PLACEHOLDER_CORNER_RADIUS_MULTIPLIER;
    rect.fills = [{ type: "SOLID", color: COLORS.placeholder }];
    frame.appendChild(rect);
    return frame;
  }
  function getButtonIcon(iconId, size) {
    const iconSize = ICON_SIZE_MAP[size] || FALLBACK_VALUES.iconSize.base;
    const instance = createIconInstance(iconId, iconSize);
    if (instance) {
      return instance;
    }
    console.warn(`Using placeholder for icon: ${iconId}`);
    return createPlaceholderIcon(iconSize);
  }
  function createLoader(size) {
    if (size === void 0) size = 16;
    const frame = figma.createFrame();
    frame.name = "Loader";
    frame.resize(size, size);
    frame.fills = [];
    const spinner = figma.createEllipse();
    spinner.resize(size, size);
    spinner.x = 0;
    spinner.y = 0;
    spinner.fills = [];
    spinner.strokes = [{ type: "SOLID", color: COLORS.spinnerStroke }];
    spinner.strokeWeight = 2;
    spinner.strokeAlign = "CENTER";
    spinner.dashPattern = [...DASH_PATTERN.standard];
    frame.appendChild(spinner);
    return frame;
  }
  function bindIconColor(icon, colorVariableName) {
    const isHardcodedWhite = colorVariableName === "text-white" || colorVariableName === "!text-white";
    let figmaVariableName = colorVariableName;
    if (colorVariableName === "text-kumo-default") {
      figmaVariableName = VAR_NAMES.text.default;
    } else if (colorVariableName === "text-kumo-inverse") {
      figmaVariableName = VAR_NAMES.text.inverse;
    } else if (colorVariableName === "fill-kumo-contrast") {
      figmaVariableName = VAR_NAMES.color.contrast;
    } else if (colorVariableName === "text-kumo-subtle") {
      figmaVariableName = VAR_NAMES.text.subtle;
    } else if (colorVariableName === "text-kumo-danger") {
      figmaVariableName = VAR_NAMES.text.danger;
    } else if (colorVariableName === "text-kumo-link") {
      figmaVariableName = VAR_NAMES.text.link;
    } else if (colorVariableName === "text-kumo-inactive") {
      figmaVariableName = VAR_NAMES.text.inactive;
    } else if (colorVariableName === "text-kumo-strong") {
      figmaVariableName = VAR_NAMES.text.strong;
    }
    let variable;
    if (!isHardcodedWhite) {
      variable = getVariableByName(figmaVariableName);
      if (!variable) {
        console.warn(
          "Failed to bind icon color: variable '" + figmaVariableName + "' not found (from '" + colorVariableName + "')"
        );
        figma.notify("Icon color variable not found: " + figmaVariableName, {
          error: true
        });
        return;
      }
    }
    function traverseAndBind(node) {
      if (node.type === "VECTOR" || node.type === "ELLIPSE" || node.type === "RECTANGLE" || node.type === "POLYGON" || node.type === "STAR" || node.type === "LINE") {
        if (isHardcodedWhite) {
          const whiteFill = {
            type: "SOLID",
            color: { r: 1, g: 1, b: 1 }
          };
          node.fills = [whiteFill];
        } else if (variable) {
          bindFillToVariable(node, variable.id);
        }
      }
      if ("children" in node && node.children) {
        for (let i = 0; i < node.children.length; i++) {
          traverseAndBind(node.children[i]);
        }
      }
    }
    traverseAndBind(icon);
  }

  // src/generators/banner.ts
  var bannerData = component_registry_default.components.Banner;
  var bannerProps = bannerData.props;
  var variantProp2 = bannerProps.variant;
  var BANNER_BASE_STYLES = bannerData.baseStyles || "flex w-full items-center gap-2 rounded-lg border px-4 py-1.5 text-base";
  var BANNER_ICONS = {
    default: "ph-info",
    alert: "ph-warning",
    error: "ph-warning"
  };
  async function createBannerComponent(variant) {
    const classes = variantProp2.classes[variant] || "";
    const description = variantProp2.descriptions[variant] || "";
    const baseStyles = parseTailwindClasses(BANNER_BASE_STYLES);
    const variantStyles = parseTailwindClasses(classes);
    const component = figma.createComponent();
    component.name = "variant=" + variant;
    component.description = description;
    component.layoutMode = "HORIZONTAL";
    component.primaryAxisAlignItems = "CENTER";
    component.counterAxisAlignItems = "CENTER";
    component.itemSpacing = baseStyles.gap || FALLBACK_VALUES.gap.medium;
    component.paddingLeft = baseStyles.paddingX || FALLBACK_VALUES.padding.standard;
    component.paddingRight = baseStyles.paddingX || FALLBACK_VALUES.padding.standard;
    component.paddingTop = baseStyles.paddingY || FALLBACK_VALUES.padding.vertical;
    component.paddingBottom = baseStyles.paddingY || FALLBACK_VALUES.padding.vertical;
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "AUTO";
    component.cornerRadius = baseStyles.borderRadius || FALLBACK_VALUES.borderRadius.large;
    if (variantStyles.fillVariable) {
      bindFillToVariableWithOpacity(component, variantStyles.fillVariable);
    } else {
      component.fills = [];
    }
    if (variantStyles.strokeVariable) {
      const strokeVar = getVariableByName(variantStyles.strokeVariable);
      if (strokeVar) {
        bindStrokeToVariable(component, strokeVar.id, 1);
      }
    }
    const iconId = BANNER_ICONS[variant] || "ph-info";
    const iconSize = FONT_SIZE.lg;
    const iconInstance = createIconInstance(iconId, iconSize);
    if (iconInstance) {
      iconInstance.name = "Icon";
      if (variantStyles.textVariable) {
        bindIconColor(iconInstance, variantStyles.textVariable);
      }
      component.appendChild(iconInstance);
    } else {
      const iconPlaceholder = figma.createRectangle();
      iconPlaceholder.name = "Icon (placeholder)";
      iconPlaceholder.resize(iconSize, iconSize);
      iconPlaceholder.cornerRadius = 2;
      if (variantStyles.textVariable) {
        const iconColorVar = getVariableByName(variantStyles.textVariable);
        if (iconColorVar) {
          bindFillToVariable(iconPlaceholder, iconColorVar.id);
        }
      }
      component.appendChild(iconPlaceholder);
    }
    const textNode = await createTextNode(
      "This is a banner message",
      baseStyles.fontSize || FALLBACK_VALUES.fontSize,
      // text-base = 16px
      baseStyles.fontWeight || FALLBACK_VALUES.fontWeight.normal
      // normal weight (CSS default)
    );
    textNode.name = "Text";
    if (variantStyles.textVariable) {
      const textVar = getVariableByName(variantStyles.textVariable);
      if (textVar) {
        bindTextColorToVariable(textNode, textVar.id);
      }
    }
    component.appendChild(textNode);
    return component;
  }
  async function generateBannerComponents(startY) {
    if (startY === void 0) startY = 100;
    const variants = variantProp2.values;
    const components = [];
    const rowLabels = [];
    const rowGap = GRID_LAYOUT.rowGap.standard;
    const labelColumnWidth = GRID_LAYOUT.labelColumnWidth.standard;
    let currentY = 0;
    for (let i = 0; i < variants.length; i++) {
      const variant = variants[i];
      const component = await createBannerComponent(variant);
      rowLabels.push({ y: currentY, text: "variant=" + variant });
      component.x = labelColumnWidth;
      component.y = currentY;
      currentY += component.height + rowGap;
      components.push(component);
    }
    const componentSet = figma.combineAsVariants(components, figma.currentPage);
    componentSet.name = "Banner";
    componentSet.description = "Banner component with variant styles";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height;
    const contentYOffset = SECTION_TITLE.height;
    const lightSection = createModeSection(figma.currentPage, "Banner", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    const darkSection = createModeSection(figma.currentPage, "Banner", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + contentYOffset;
    for (const label of rowLabels) {
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.md
        // +8 to vertically center with banner
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (const component of components) {
      const instance = component.createInstance();
      instance.x = component.x + SECTION_PADDING + labelColumnWidth;
      instance.y = component.y + SECTION_PADDING + contentYOffset;
      darkSection.frame.appendChild(instance);
    }
    for (const label of rowLabels) {
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.md
      );
      darkSection.frame.appendChild(labelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2 + contentYOffset;
    lightSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    darkSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logComplete(
      "Generated Banner ComponentSet with " + variants.length + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }

  // src/generators/breadcrumbs.ts
  var breadcrumbsComponent = component_registry_default.components.Breadcrumbs;
  var breadcrumbsProps = breadcrumbsComponent.props;
  var sizeProp = breadcrumbsProps.size;
  async function createBreadcrumbsComponent(size) {
    var _a6, _b3, _c3;
    const classes = sizeProp.classes[size] || "";
    const description = sizeProp.descriptions[size] || "";
    const sizeStyles = parseTailwindClasses(classes);
    const component = figma.createComponent();
    component.name = `size=${size}`;
    component.description = description;
    component.layoutMode = "HORIZONTAL";
    component.primaryAxisAlignItems = "CENTER";
    component.counterAxisAlignItems = "CENTER";
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "FIXED";
    const height = (_a6 = sizeStyles.height) != null ? _a6 : size === "sm" ? theme_data_default.tailwind.spacing.scale["10"] : theme_data_default.tailwind.spacing.scale["12"];
    component.resize(component.width, height);
    const gap = (_b3 = sizeStyles.gap) != null ? _b3 : size === "sm" ? theme_data_default.tailwind.spacing.scale["0.5"] : theme_data_default.tailwind.spacing.scale["1"];
    component.itemSpacing = gap;
    const fontSize = (_c3 = sizeStyles.fontSize) != null ? _c3 : size === "sm" ? FONT_SIZE.base : FONT_SIZE.lg;
    const linkTextVar = getVariableByName(VAR_NAMES.text.muted);
    const currentTextVar = getVariableByName(VAR_NAMES.text.surface);
    const separatorTextVar = getVariableByName(VAR_NAMES.text.disabled);
    const link1 = figma.createFrame();
    link1.name = "Link";
    link1.layoutMode = "HORIZONTAL";
    link1.primaryAxisAlignItems = "CENTER";
    link1.counterAxisAlignItems = "CENTER";
    link1.itemSpacing = theme_data_default.tailwind.spacing.scale["1"];
    link1.primaryAxisSizingMode = "AUTO";
    link1.counterAxisSizingMode = "AUTO";
    link1.fills = [];
    const link1Text = await createTextNode("Home", fontSize, 400);
    if (linkTextVar) {
      bindTextColorToVariable(link1Text, linkTextVar.id);
    }
    link1.appendChild(link1Text);
    component.appendChild(link1);
    const sep1 = await createSeparatorIcon(separatorTextVar == null ? void 0 : separatorTextVar.id);
    component.appendChild(sep1);
    const link2 = figma.createFrame();
    link2.name = "Link";
    link2.layoutMode = "HORIZONTAL";
    link2.primaryAxisAlignItems = "CENTER";
    link2.counterAxisAlignItems = "CENTER";
    link2.itemSpacing = theme_data_default.tailwind.spacing.scale["1"];
    link2.primaryAxisSizingMode = "AUTO";
    link2.counterAxisSizingMode = "AUTO";
    link2.fills = [];
    const link2Text = await createTextNode("Projects", fontSize, 400);
    if (linkTextVar) {
      bindTextColorToVariable(link2Text, linkTextVar.id);
    }
    link2.appendChild(link2Text);
    component.appendChild(link2);
    const sep2 = await createSeparatorIcon(separatorTextVar == null ? void 0 : separatorTextVar.id);
    component.appendChild(sep2);
    const current = figma.createFrame();
    current.name = "Current";
    current.layoutMode = "HORIZONTAL";
    current.primaryAxisAlignItems = "CENTER";
    current.counterAxisAlignItems = "CENTER";
    current.itemSpacing = theme_data_default.tailwind.spacing.scale["1"];
    current.primaryAxisSizingMode = "AUTO";
    current.counterAxisSizingMode = "AUTO";
    current.fills = [];
    const currentText = await createTextNode("Current Project", fontSize, 500);
    if (currentTextVar) {
      bindTextColorToVariable(currentText, currentTextVar.id);
    }
    current.appendChild(currentText);
    component.appendChild(current);
    return component;
  }
  async function createSeparatorIcon(textVariableId) {
    const separatorFrame = figma.createFrame();
    separatorFrame.name = "Separator";
    const separatorSize = theme_data_default.tailwind.spacing.scale["6"];
    separatorFrame.resize(separatorSize, separatorSize);
    separatorFrame.fills = [];
    separatorFrame.layoutMode = "HORIZONTAL";
    separatorFrame.primaryAxisAlignItems = "CENTER";
    separatorFrame.counterAxisAlignItems = "CENTER";
    const disabledGray = "#999999";
    const svgString = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M10.75 8.75L14.25 12L10.75 15.25" stroke="${disabledGray}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
    try {
      const svgNode = figma.createNodeFromSvg(svgString);
      svgNode.name = "chevron";
      if (textVariableId && "children" in svgNode) {
        for (const child of svgNode.children) {
          if ("strokes" in child && child.strokes && child.strokes.length > 0) {
            try {
              const variable = figma.variables.getVariableById(textVariableId);
              if (variable) {
                child.setBoundVariable("strokes", variable);
              }
            } catch (e) {
            }
          }
        }
      }
      separatorFrame.appendChild(svgNode);
    } catch (error) {
      logWarn(`Failed to create separator icon: ${String(error)}`);
      const fallbackText = await createTextNode(">", 16, 400);
      separatorFrame.appendChild(fallbackText);
    }
    return separatorFrame;
  }
  async function generateBreadcrumbsComponents(startY) {
    if (startY === void 0) startY = 100;
    const sizes = sizeProp.values;
    const components = [];
    const rowLabels = [];
    const rowGap = GRID_LAYOUT.rowGap.medium;
    const labelColumnWidth = GRID_LAYOUT.labelColumnWidth.medium;
    let currentY = 0;
    for (let i = 0; i < sizes.length; i++) {
      const size = sizes[i];
      const component = await createBreadcrumbsComponent(size);
      rowLabels.push({ y: currentY, text: `size=${size}` });
      component.x = labelColumnWidth;
      component.y = currentY;
      currentY += component.height + rowGap;
      components.push(component);
    }
    const componentSet = figma.combineAsVariants(components, figma.currentPage);
    componentSet.name = "Breadcrumbs";
    componentSet.description = "Breadcrumbs component with size variants";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height;
    const contentYOffset = SECTION_TITLE.height;
    const lightSection = createModeSection(
      figma.currentPage,
      "Breadcrumbs",
      "light"
    );
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    const darkSection = createModeSection(
      figma.currentPage,
      "Breadcrumbs",
      "dark"
    );
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + contentYOffset;
    for (const label of rowLabels) {
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.mdLg
        // Center vertically with breadcrumbs
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (const component of components) {
      const instance = component.createInstance();
      instance.x = component.x + SECTION_PADDING + labelColumnWidth;
      instance.y = component.y + SECTION_PADDING + contentYOffset;
      darkSection.frame.appendChild(instance);
    }
    for (const label of rowLabels) {
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.mdLg
      );
      darkSection.frame.appendChild(labelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2 + contentYOffset;
    lightSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    darkSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logInfo(
      `\u2705 Generated Breadcrumbs ComponentSet with ${sizes.length} sizes (light + dark)`
    );
    return startY + totalHeight + SECTION_GAP;
  }

  // src/generators/button.ts
  var buttonProps = component_registry_default.components.Button.props;
  var variantProp3 = buttonProps.variant;
  var sizeProp2 = buttonProps.size;
  var shapeProp = buttonProps.shape;
  function getCompactSizeMap() {
    var _a6, _b3;
    const compactSizeClasses = {
      xs: "size-3.5",
      sm: "size-6.5",
      base: "size-9",
      lg: "size-10"
    };
    const result = {};
    for (const size of sizeProp2.values) {
      const classes = compactSizeClasses[size];
      if (classes) {
        const parsed = parseTailwindClasses(classes);
        const fallbackSize = FALLBACK_VALUES.buttonCompactSize[size];
        result[size] = (_b3 = (_a6 = parsed.width) != null ? _a6 : fallbackSize) != null ? _b3 : FALLBACK_VALUES.height.base;
      }
    }
    return result;
  }
  var COMPACT_SIZE_MAP_LOCAL = getCompactSizeMap();
  function getStateStylesMap() {
    return {
      primary: {
        // hover:bg-kumo-brand-hover focus:bg-kumo-brand-hover
        hover: { fillVariable: VAR_NAMES.color.brandHover },
        focus: { fillVariable: VAR_NAMES.color.brandHover, addRing: true },
        pressed: { fillVariable: VAR_NAMES.color.brandHover }
      },
      secondary: {
        // not-disabled:hover:bg-secondary, not-disabled:hover:border-secondary!
        hover: {
          fillVariable: VAR_NAMES.color.control,
          strokeVariable: VAR_NAMES.color.control
        },
        focus: { addRing: true },
        // data-[state=open]:bg-kumo-control
        pressed: { fillVariable: VAR_NAMES.color.control }
      },
      ghost: {
        // hover:bg-kumo-tint
        hover: { fillVariable: VAR_NAMES.color.tint },
        focus: { addRing: true },
        pressed: { fillVariable: VAR_NAMES.color.tint }
      },
      destructive: {
        // hover:bg-kumo-danger/70
        hover: { fillVariable: VAR_NAMES.color.danger + "/70" },
        focus: { addRing: true },
        pressed: { fillVariable: VAR_NAMES.color.danger + "/70" }
      },
      "secondary-destructive": {
        // not-disabled:hover:bg-secondary, not-disabled:hover:border-secondary!
        hover: {
          fillVariable: VAR_NAMES.color.control,
          strokeVariable: VAR_NAMES.color.control
        },
        focus: { addRing: true },
        pressed: { fillVariable: VAR_NAMES.color.control }
      },
      outline: {
        hover: { fillVariable: VAR_NAMES.color.control },
        focus: { addRing: true },
        pressed: { fillVariable: VAR_NAMES.color.control }
      }
    };
  }
  var STATE_STYLES = getStateStylesMap();
  async function createButtonComponent(variant, size, shape, disabled, loading, state) {
    const variantClasses = variantProp3.classes[variant] || "";
    const sizeClasses = sizeProp2.classes[size] || "";
    const variantStyles = parseTailwindClasses(variantClasses);
    const sizeStyles = parseTailwindClasses(sizeClasses);
    const component = figma.createComponent();
    component.name = "variant=" + variant + ", size=" + size + ", shape=" + shape + ", disabled=" + disabled + ", loading=" + loading + ", state=" + state;
    const isCompactShape = shape === "square" || shape === "circle";
    component.layoutMode = "HORIZONTAL";
    component.primaryAxisAlignItems = "CENTER";
    component.counterAxisAlignItems = "CENTER";
    if (isCompactShape) {
      const buttonSize = COMPACT_SIZE_MAP_LOCAL[size] || FALLBACK_VALUES.height.base;
      component.primaryAxisSizingMode = "FIXED";
      component.counterAxisSizingMode = "FIXED";
      component.resize(buttonSize, buttonSize);
      component.paddingLeft = 0;
      component.paddingRight = 0;
    } else {
      component.primaryAxisSizingMode = "AUTO";
      component.counterAxisSizingMode = "FIXED";
      component.paddingLeft = sizeStyles.paddingX || FALLBACK_VALUES.padding.horizontal;
      component.paddingRight = sizeStyles.paddingX || FALLBACK_VALUES.padding.horizontal;
      component.resize(100, sizeStyles.height || FALLBACK_VALUES.height.base);
    }
    component.paddingTop = 0;
    component.paddingBottom = 0;
    component.itemSpacing = sizeStyles.gap || FALLBACK_VALUES.gap.standard;
    if (shape === "circle") {
      component.cornerRadius = BORDER_RADIUS.full;
    } else {
      component.cornerRadius = sizeStyles.borderRadius !== void 0 ? sizeStyles.borderRadius : BORDER_RADIUS.lg;
    }
    if (variantStyles.fillVariable) {
      const fillVar = getVariableByName(variantStyles.fillVariable);
      if (fillVar) {
        bindFillToVariable(component, fillVar.id);
      }
    } else {
      component.fills = [];
    }
    if (variantStyles.hasBorder && variantStyles.strokeVariable) {
      const strokeVar = getVariableByName(variantStyles.strokeVariable);
      if (strokeVar) {
        bindStrokeToVariable(component, strokeVar.id, 1);
      }
    }
    if (state !== "default" && !disabled && !loading) {
      const stateStyle = STATE_STYLES[variant] && STATE_STYLES[variant][state];
      if (stateStyle) {
        if (stateStyle.fillVariable) {
          const stateFillVar = getVariableByName(stateStyle.fillVariable);
          if (stateFillVar) {
            bindFillToVariable(component, stateFillVar.id);
          } else {
            const baseVarName = stateStyle.fillVariable.split("/")[0];
            const opacityMatch = stateStyle.fillVariable.match(/\/(\d+)$/);
            const baseFillVar = getVariableByName(baseVarName);
            if (baseFillVar) {
              bindFillToVariable(component, baseFillVar.id);
              if (opacityMatch) {
                const opacityValue = parseInt(opacityMatch[1], 10) / 100;
                const fills = component.fills;
                if (fills && fills.length > 0) {
                  const newFills = [];
                  for (let fi = 0; fi < fills.length; fi++) {
                    const fill = Object.assign({}, fills[fi]);
                    fill.opacity = opacityValue;
                    newFills.push(fill);
                  }
                  component.fills = newFills;
                }
              }
            } else {
              logWarn(
                "State fill variable not found:",
                stateStyle.fillVariable,
                "for variant=" + variant,
                "state=" + state + ". Using default fill."
              );
              const fallbackVar = getVariableByName(VAR_NAMES.color.base);
              if (fallbackVar) {
                bindFillToVariable(component, fallbackVar.id);
              }
            }
          }
        }
        if (stateStyle.strokeVariable) {
          const stateStrokeVar = getVariableByName(stateStyle.strokeVariable);
          if (stateStrokeVar) {
            bindStrokeToVariable(component, stateStrokeVar.id, 1);
          }
        }
        if (stateStyle.addRing) {
          const ringVar = getVariableByName(VAR_NAMES.color.brand);
          if (ringVar) {
            bindStrokeToVariable(component, ringVar.id, 2);
          }
        }
      }
    }
    if (disabled) {
      component.opacity = OPACITY.disabled;
    }
    if (loading) {
      const loaderSize = size === "lg" ? 16 : 14;
      const loader = createLoader(loaderSize);
      component.appendChild(loader);
    }
    if (isCompactShape && !loading) {
      const icon = getButtonIcon(DEFAULT_ICONS.plus, size);
      if (variantStyles.isWhiteText) {
        bindIconColor(icon, "text-white");
      } else if (variantStyles.textVariable) {
        bindIconColor(icon, variantStyles.textVariable);
      } else {
        bindIconColor(icon, "text-kumo-default");
      }
      component.appendChild(icon);
    }
    if (shape === "base") {
      const fontWeight = FALLBACK_VALUES.fontWeight.medium;
      const labelText = loading ? "Loading..." : "Button";
      const textNode = await createTextNode(
        labelText,
        sizeStyles.fontSize || FALLBACK_VALUES.fontSize,
        fontWeight
      );
      textNode.name = "Label";
      if (variantStyles.isWhiteText) {
        setWhiteTextColor(textNode);
      } else if (variantStyles.textVariable) {
        const textVar = getVariableByName(variantStyles.textVariable);
        if (textVar) {
          bindTextColorToVariable(textNode, textVar.id);
        }
      }
      component.appendChild(textNode);
    }
    return component;
  }
  async function generateButtonComponents(page, startY) {
    if (startY === void 0) startY = 100;
    figma.currentPage = page;
    const variants = variantProp3.values;
    const sizes = sizeProp2.values;
    const components = [];
    const rowLabels = [];
    const componentGap = 16;
    const rowGap = GRID_LAYOUT.rowGap.extraSpacious;
    const headerRowHeight = GRID_LAYOUT.headerRowHeight;
    const labelColumnWidth = GRID_LAYOUT.labelColumnWidth.wider;
    const rowComponents = /* @__PURE__ */ new Map();
    const rowLabelTexts = /* @__PURE__ */ new Map();
    let columnHeaders = [];
    const baseShapeColumnOrder = [
      { state: "default", disabled: false, loading: false },
      { state: "hover", disabled: false, loading: false },
      { state: "focus", disabled: false, loading: false },
      { state: "pressed", disabled: false, loading: false },
      { state: "default", disabled: true, loading: false },
      { state: "default", disabled: false, loading: true }
    ];
    for (let vi = 0; vi < variants.length; vi++) {
      const variant = variants[vi];
      let rowIndex = vi;
      rowLabelTexts.set(rowIndex, "variant=" + variant);
      if (!rowComponents.has(rowIndex)) {
        rowComponents.set(rowIndex, []);
      }
      for (let ci = 0; ci < baseShapeColumnOrder.length; ci++) {
        const colConfig = baseShapeColumnOrder[ci];
        const component = await createButtonComponent(
          variant,
          "base",
          // Always base size for variant rows
          "base",
          // Always base shape
          colConfig.disabled,
          colConfig.loading,
          colConfig.state
        );
        rowComponents.get(rowIndex).push(component);
        components.push(component);
      }
    }
    const sizeRowIndex = variants.length;
    rowLabelTexts.set(sizeRowIndex, "shape=base (sizes)");
    if (!rowComponents.has(sizeRowIndex)) {
      rowComponents.set(sizeRowIndex, []);
    }
    for (let sizeIdx = 0; sizeIdx < sizes.length; sizeIdx++) {
      const sizeVal = sizes[sizeIdx];
      const sizeComponent = await createButtonComponent(
        "secondary",
        sizeVal,
        "base",
        // base shape = text button
        false,
        false,
        "default"
      );
      rowComponents.get(sizeRowIndex).push(sizeComponent);
      components.push(sizeComponent);
    }
    const squareRowIndex = variants.length + 1;
    rowLabelTexts.set(squareRowIndex, "shape=square");
    if (!rowComponents.has(squareRowIndex)) {
      rowComponents.set(squareRowIndex, []);
    }
    for (let si = 0; si < sizes.length; si++) {
      const size = sizes[si];
      const squareComponent = await createButtonComponent(
        "secondary",
        size,
        "square",
        false,
        false,
        "default"
      );
      rowComponents.get(squareRowIndex).push(squareComponent);
      components.push(squareComponent);
    }
    const circleRowIndex = variants.length + 2;
    rowLabelTexts.set(circleRowIndex, "shape=circle");
    if (!rowComponents.has(circleRowIndex)) {
      rowComponents.set(circleRowIndex, []);
    }
    for (let si2 = 0; si2 < sizes.length; si2++) {
      const size2 = sizes[si2];
      const circleComponent = await createButtonComponent(
        "secondary",
        size2,
        "circle",
        false,
        false,
        "default"
      );
      rowComponents.get(circleRowIndex).push(circleComponent);
      components.push(circleComponent);
    }
    const variantColumnHeaders = [
      "default",
      "hover",
      "focus",
      "pressed",
      "disabled",
      "loading"
    ];
    const shapeColumnHeaders = ["xs", "sm", "base", "lg"];
    const shapeColumnHeaderPositions = [];
    const shapeColumnXPositions = [];
    let yOffset = headerRowHeight;
    const variantRowCount = variants.length;
    const totalRows = variantRowCount + 3;
    const sectionGap = 60;
    const firstShapeRowIndex = variantRowCount;
    for (let i = 0; i < totalRows; i++) {
      const row = rowComponents.get(i) || [];
      let xOffset = labelColumnWidth;
      if (i === variantRowCount) {
        yOffset += sectionGap;
      }
      const labelText = rowLabelTexts.get(i);
      if (labelText && row.length > 0) {
        rowLabels.push({ y: yOffset, text: labelText });
      }
      if (i === 0) {
        for (let hi = 0; hi < variantColumnHeaders.length; hi++) {
          columnHeaders.push({
            x: xOffset + hi * (100 + componentGap),
            // Approximate width
            text: variantColumnHeaders[hi]
          });
        }
      }
      const isShapeRow = i >= firstShapeRowIndex;
      const isFirstShapeRow = i === firstShapeRowIndex;
      for (let j = 0; j < row.length; j++) {
        const comp = row[j];
        if (isShapeRow && !isFirstShapeRow && j < shapeColumnXPositions.length) {
          comp.x = shapeColumnXPositions[j];
        } else {
          comp.x = xOffset;
        }
        comp.y = yOffset;
        if (isFirstShapeRow && j < shapeColumnHeaders.length) {
          shapeColumnXPositions.push(xOffset);
          shapeColumnHeaderPositions.push({
            x: xOffset,
            text: shapeColumnHeaders[j]
          });
        }
        xOffset += comp.width + componentGap;
      }
      if (row.length > 0) {
        yOffset += rowGap;
      }
    }
    const firstRow = rowComponents.get(0) || [];
    if (firstRow.length > 0) {
      columnHeaders = [];
      let headerXOffset = labelColumnWidth;
      for (let chi = 0; chi < firstRow.length; chi++) {
        const headerComp = firstRow[chi];
        columnHeaders.push({
          x: headerXOffset,
          text: variantColumnHeaders[chi] || ""
        });
        headerXOffset += headerComp.width + componentGap;
      }
    }
    let shapeHeaderY = 0;
    const squareRow = rowComponents.get(variantRowCount) || [];
    if (squareRow.length > 0) {
      shapeHeaderY = squareRow[0].y - headerRowHeight - 8;
    }
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "Button";
    componentSet.description = "Button component with variant, size, shape, disabled, loading, and state properties";
    componentSet.layoutMode = "NONE";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height + headerRowHeight;
    const contentYOffset = SECTION_TITLE.height;
    const lightSection = createModeSection(page, "Button", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    const darkSection = createModeSection(page, "Button", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + headerRowHeight + contentYOffset;
    await createColumnHeaders(
      columnHeaders.map(function(h) {
        return { x: h.x + SECTION_PADDING, text: h.text };
      }),
      SECTION_PADDING + contentYOffset,
      lightSection.frame
    );
    if (shapeColumnHeaderPositions.length > 0 && shapeHeaderY > 0) {
      await createColumnHeaders(
        shapeColumnHeaderPositions.map(function(h) {
          return { x: h.x + SECTION_PADDING, text: h.text };
        }),
        SECTION_PADDING + contentYOffset + shapeHeaderY,
        lightSection.frame
      );
    }
    for (let li = 0; li < rowLabels.length; li++) {
      const label = rowLabels[li];
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.lg
        // Large offset to vertically center with button
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (let k = 0; k < components.length; k++) {
      const origComp = components[k];
      const instance = origComp.createInstance();
      instance.x = origComp.x + SECTION_PADDING + labelColumnWidth;
      instance.y = origComp.y + SECTION_PADDING + headerRowHeight + contentYOffset;
      darkSection.frame.appendChild(instance);
    }
    await createColumnHeaders(
      columnHeaders.map(function(h) {
        return { x: h.x + SECTION_PADDING, text: h.text };
      }),
      SECTION_PADDING + contentYOffset,
      darkSection.frame
    );
    if (shapeColumnHeaderPositions.length > 0 && shapeHeaderY > 0) {
      await createColumnHeaders(
        shapeColumnHeaderPositions.map(function(h) {
          return { x: h.x + SECTION_PADDING, text: h.text };
        }),
        SECTION_PADDING + contentYOffset + shapeHeaderY,
        darkSection.frame
      );
    }
    for (let di = 0; di < rowLabels.length; di++) {
      const darkLabel = rowLabels[di];
      const darkLabelNode = await createRowLabel(
        darkLabel.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + darkLabel.y + GRID_LAYOUT.labelVerticalOffset.lg
      );
      darkSection.frame.appendChild(darkLabelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2 + contentYOffset;
    lightSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    darkSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logInfo(
      "\u2705 Generated Button ComponentSet with " + components.length + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }
  var BUTTON_VARIANTS_EXPORT = variantProp3.values;
  var BUTTON_SIZES_EXPORT = sizeProp2.values;
  var BUTTON_SHAPES_EXPORT = shapeProp.values;

  // src/generators/checkbox.ts
  var checkboxComponent = component_registry_default.components.Checkbox;
  var checkboxProps = checkboxComponent.props;
  var checkboxStyling = checkboxComponent.styling;
  var variantProp4 = checkboxProps.variant;
  var CHECKBOX_STATES = [
    "unchecked",
    "checked",
    "indeterminate"
  ];
  function getCheckboxStylingConfig() {
    return {
      dimensions: checkboxStyling.dimensions,
      borderRadius: checkboxStyling.borderRadius,
      baseTokens: checkboxStyling.baseTokens,
      states: checkboxStyling.states,
      icons: checkboxStyling.icons
    };
  }
  function getCheckboxBoxSize() {
    return theme_data_default.tailwind.spacing.scale["4"];
  }
  function getCheckboxIconSize() {
    var _a6;
    const styling = getCheckboxStylingConfig();
    return ((_a6 = styling.icons[0]) == null ? void 0 : _a6.size) || FALLBACK_VALUES.iconSize.small;
  }
  function getCheckboxLabelGap() {
    return SPACING.base;
  }
  function getCheckboxBorderRadius() {
    return BORDER_RADIUS.sm;
  }
  function getCheckboxBgVariable(state) {
    const isActive = state === "checked" || state === "indeterminate";
    return isActive ? VAR_NAMES.color.contrast : VAR_NAMES.color.base;
  }
  function getCheckboxRingVariable(variant) {
    return variant === "error" ? VAR_NAMES.color.danger : VAR_NAMES.color.line;
  }
  function getCheckboxIconName(state) {
    if (state === "checked") return "ph-check";
    if (state === "indeterminate") return "ph-minus";
    return null;
  }
  function getCheckboxBoxConfig(state, variant, disabled) {
    const iconName = getCheckboxIconName(state);
    return {
      state,
      variant,
      disabled,
      size: getCheckboxBoxSize(),
      borderRadius: getCheckboxBorderRadius(),
      bgVariable: getCheckboxBgVariable(state),
      ringVariable: getCheckboxRingVariable(variant),
      icon: iconName,
      iconSize: iconName ? getCheckboxIconSize() : null,
      // Icon uses text-kumo-inverse from checkbox.tsx
      iconColor: iconName ? "text-kumo-inverse" : null,
      opacity: disabled ? OPACITY.disabled : 1
    };
  }
  function getCheckboxLayoutConfig() {
    return {
      layoutMode: "HORIZONTAL",
      primaryAxisAlignItems: "MIN",
      counterAxisAlignItems: "CENTER",
      primaryAxisSizingMode: "AUTO",
      counterAxisSizingMode: "AUTO",
      itemSpacing: getCheckboxLabelGap()
    };
  }
  function getCheckboxTextConfig() {
    return {
      fontSize: FONT_SIZE.base,
      // 14px from theme-kumo.css
      fontWeight: FALLBACK_VALUES.fontWeight.medium,
      // font-medium = 500
      textVariable: VAR_NAMES.text.default
    };
  }
  function getCheckboxCompleteConfig(state, variant, disabled) {
    return {
      state,
      variant,
      disabled,
      boxConfig: getCheckboxBoxConfig(state, variant, disabled),
      layoutConfig: getCheckboxLayoutConfig(),
      textConfig: getCheckboxTextConfig(),
      stylingConfig: getCheckboxStylingConfig(),
      opacity: disabled ? OPACITY.disabled : 1
    };
  }
  function createCheckboxBox(state, variant, _disabled) {
    const boxConfig = getCheckboxBoxConfig(state, variant, _disabled);
    const box = figma.createFrame();
    box.name = "Checkbox Box";
    box.resize(boxConfig.size, boxConfig.size);
    box.layoutMode = "HORIZONTAL";
    box.primaryAxisAlignItems = "CENTER";
    box.counterAxisAlignItems = "CENTER";
    box.primaryAxisSizingMode = "FIXED";
    box.counterAxisSizingMode = "FIXED";
    box.cornerRadius = boxConfig.borderRadius;
    const bgVar = getVariableByName(boxConfig.bgVariable);
    if (bgVar) {
      bindFillToVariable(box, bgVar.id);
    }
    const ringVar = getVariableByName(boxConfig.ringVariable);
    if (ringVar) {
      bindStrokeToVariable(box, ringVar.id, 1);
    }
    if (boxConfig.icon && boxConfig.iconSize) {
      const iconInstance = createIconInstance(boxConfig.icon, boxConfig.iconSize);
      if (iconInstance) {
        bindIconColor(iconInstance, boxConfig.iconColor || "text-kumo-inverse");
        box.appendChild(iconInstance);
      }
    }
    return box;
  }
  async function createCheckboxComponent(state, variant, disabled, labelText) {
    const completeConfig = getCheckboxCompleteConfig(state, variant, disabled);
    const layoutConfig = completeConfig.layoutConfig;
    const textConfig = completeConfig.textConfig;
    const component = figma.createComponent();
    component.name = "state=" + state + ", variant=" + variant + ", disabled=" + disabled;
    const variantDesc = variantProp4.descriptions[variant] || "";
    component.description = variantDesc;
    component.layoutMode = layoutConfig.layoutMode;
    component.primaryAxisAlignItems = layoutConfig.primaryAxisAlignItems;
    component.counterAxisAlignItems = layoutConfig.counterAxisAlignItems;
    component.primaryAxisSizingMode = layoutConfig.primaryAxisSizingMode;
    component.counterAxisSizingMode = layoutConfig.counterAxisSizingMode;
    component.itemSpacing = layoutConfig.itemSpacing;
    component.fills = [];
    const checkboxBox = createCheckboxBox(state, variant, disabled);
    component.appendChild(checkboxBox);
    const label = await createTextNode(
      labelText,
      textConfig.fontSize,
      textConfig.fontWeight
    );
    const textVar = getVariableByName(textConfig.textVariable);
    if (textVar) {
      bindTextColorToVariable(label, textVar.id);
    }
    component.appendChild(label);
    if (disabled) {
      component.opacity = completeConfig.opacity;
    }
    return component;
  }
  function getCheckboxLabel() {
    return "Label";
  }
  async function generateCheckboxComponents(page, startY = 100) {
    figma.currentPage = page;
    const states = CHECKBOX_STATES;
    const variants = variantProp4.values;
    const components = [];
    const rowLabels = [];
    const componentGap = 24;
    const rowGap = GRID_LAYOUT.rowGap.standard;
    const headerRowHeight = GRID_LAYOUT.headerRowHeight;
    const labelColumnWidth = GRID_LAYOUT.labelColumnWidth.medium;
    const columnHeaderTexts = ["Unchecked", "Checked", "Indeterminate"];
    const columnXPositions = [];
    let currentY = headerRowHeight;
    for (let vi = 0; vi < variants.length; vi++) {
      const variant = variants[vi];
      rowLabels.push({ y: currentY, text: "variant=" + variant });
      let currentX = labelColumnWidth;
      for (let si = 0; si < states.length; si++) {
        const state = states[si];
        const component = await createCheckboxComponent(
          state,
          variant,
          false,
          getCheckboxLabel()
        );
        component.x = currentX;
        component.y = currentY;
        if (vi === 0) {
          columnXPositions.push(currentX);
        }
        currentX += component.width + componentGap;
        components.push(component);
      }
      currentY += rowGap;
      rowLabels.push({
        y: currentY,
        text: "variant=" + variant + ", disabled=true"
      });
      currentX = labelColumnWidth;
      for (let sdi = 0; sdi < states.length; sdi++) {
        const stateD = states[sdi];
        const componentD = await createCheckboxComponent(
          stateD,
          variant,
          true,
          getCheckboxLabel()
        );
        componentD.x = currentX;
        componentD.y = currentY;
        currentX += componentD.width + componentGap;
        components.push(componentD);
      }
      currentY += rowGap;
    }
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "Checkbox";
    componentSet.description = "Checkbox component with state (unchecked/checked/indeterminate), variant (default/error), and disabled properties. Includes label text.";
    componentSet.layoutMode = "NONE";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height + headerRowHeight;
    const contentYOffset = SECTION_TITLE.height;
    const lightSection = createModeSection(page, "Checkbox", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    const darkSection = createModeSection(page, "Checkbox", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + headerRowHeight + contentYOffset;
    let columnHeaders = [];
    for (let i = 0; i < columnXPositions.length; i++) {
      columnHeaders.push({
        x: columnXPositions[i] + SECTION_PADDING,
        text: columnHeaderTexts[i]
      });
    }
    await createColumnHeaders(
      columnHeaders,
      SECTION_PADDING + contentYOffset,
      lightSection.frame
    );
    for (let li = 0; li < rowLabels.length; li++) {
      const labelData = rowLabels[li];
      const labelNode = await createRowLabel(
        labelData.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + labelData.y + GRID_LAYOUT.labelVerticalOffset.sm
        // Small offset to vertically center with checkbox
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (let ci = 0; ci < components.length; ci++) {
      const comp = components[ci];
      const instance = comp.createInstance();
      instance.x = comp.x + SECTION_PADDING + labelColumnWidth;
      instance.y = comp.y + SECTION_PADDING + headerRowHeight + contentYOffset;
      darkSection.frame.appendChild(instance);
    }
    await createColumnHeaders(
      columnHeaders,
      SECTION_PADDING + contentYOffset,
      darkSection.frame
    );
    for (let dli = 0; dli < rowLabels.length; dli++) {
      const darkLabelData = rowLabels[dli];
      const darkLabelNode = await createRowLabel(
        darkLabelData.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + darkLabelData.y + GRID_LAYOUT.labelVerticalOffset.sm
      );
      darkSection.frame.appendChild(darkLabelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2 + contentYOffset;
    lightSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    darkSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logInfo(
      "\u2705 Generated Checkbox ComponentSet with " + components.length + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }
  var CHECKBOX_VARIANTS_EXPORT = variantProp4.values;

  // src/generators/clipboard-text.ts
  var clipboardTextComponent = component_registry_default.components.ClipboardText;
  var clipboardTextProps = clipboardTextComponent.props;
  var clipboardTextStyling = clipboardTextComponent.styling;
  var sizeProp3 = clipboardTextProps.size;
  function getBaseStyles() {
    const inputBase = clipboardTextStyling.inputStyles.base;
    const textTokens = clipboardTextStyling.states.text;
    return {
      input: {
        raw: inputBase,
        parsed: parseTailwindClasses(inputBase)
      },
      text: textTokens
    };
  }
  function getSizeConfig(size) {
    let sizeVariant = clipboardTextStyling.sizeVariants[size];
    return {
      height: sizeVariant.height,
      classes: sizeVariant.classes,
      buttonSize: sizeVariant.buttonSize,
      dimensions: sizeVariant.dimensions
    };
  }
  function getInputSizeClasses(size) {
    const config = getSizeConfig(size);
    const buttonSize = config.buttonSize;
    const inputSizeClasses = clipboardTextStyling.inputStyles.sizes[buttonSize];
    if (!inputSizeClasses) {
      const baseClasses = clipboardTextStyling.inputStyles.sizes.base;
      return parseTailwindClasses(baseClasses);
    }
    return parseTailwindClasses(inputSizeClasses);
  }
  async function createClipboardTextComponent(size) {
    const sizeClasses = sizeProp3.classes[size] || "";
    const description = sizeProp3.descriptions[size] || "";
    const sizeConfig = getSizeConfig(size);
    const baseStyles = getBaseStyles();
    const inputSizeStyles = getInputSizeClasses(size);
    const inputBaseStyles = baseStyles.input.parsed;
    const textSizeStyles = parseTailwindClasses(sizeClasses);
    const clipboardTextStyles = baseStyles.text.join(" ");
    const clipboardStyles = parseTailwindClasses(clipboardTextStyles);
    const component = figma.createComponent();
    component.name = "size=" + size;
    component.description = description;
    component.layoutMode = "HORIZONTAL";
    component.primaryAxisAlignItems = "CENTER";
    component.counterAxisAlignItems = "CENTER";
    component.itemSpacing = 0;
    component.paddingLeft = 0;
    component.paddingRight = 0;
    component.paddingTop = 0;
    component.paddingBottom = 0;
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "AUTO";
    component.cornerRadius = sizeConfig.dimensions.borderRadius;
    if (clipboardStyles.fillVariable) {
      const fillVar = getVariableByName(clipboardStyles.fillVariable);
      if (fillVar) {
        bindFillToVariable(component, fillVar.id);
      }
    } else if (inputBaseStyles.fillVariable) {
      const fillVar = getVariableByName(inputBaseStyles.fillVariable);
      if (fillVar) {
        bindFillToVariable(component, fillVar.id);
      }
    }
    if (inputBaseStyles.strokeVariable) {
      const strokeVar = getVariableByName(inputBaseStyles.strokeVariable);
      if (strokeVar) {
        bindStrokeToVariable(component, strokeVar.id, 1);
      }
    }
    const textFrame = figma.createFrame();
    textFrame.name = "TextContainer";
    textFrame.layoutMode = "HORIZONTAL";
    textFrame.primaryAxisAlignItems = "CENTER";
    textFrame.counterAxisAlignItems = "CENTER";
    textFrame.primaryAxisSizingMode = "AUTO";
    textFrame.counterAxisSizingMode = "FIXED";
    textFrame.fills = [];
    textFrame.paddingLeft = sizeConfig.dimensions.paddingX;
    textFrame.paddingRight = sizeConfig.dimensions.paddingX;
    textFrame.resize(100, sizeConfig.height);
    const fontSize = textSizeStyles.fontSize || inputSizeStyles.fontSize || FALLBACK_VALUES.fontSize;
    const textNode = figma.createText();
    await figma.loadFontAsync({ family: "Roboto Mono", style: "Regular" });
    textNode.characters = "npm install @cloudflare/kumo";
    textNode.fontSize = fontSize;
    textNode.fontName = { family: "Roboto Mono", style: "Regular" };
    textNode.name = "Text";
    if (inputBaseStyles.textVariable) {
      const textVar = getVariableByName(inputBaseStyles.textVariable);
      if (textVar) {
        bindTextColorToVariable(textNode, textVar.id);
      }
    }
    textFrame.appendChild(textNode);
    component.appendChild(textFrame);
    const buttonFrame = figma.createFrame();
    buttonFrame.name = "CopyButton";
    buttonFrame.layoutMode = "HORIZONTAL";
    buttonFrame.primaryAxisAlignItems = "CENTER";
    buttonFrame.counterAxisAlignItems = "CENTER";
    buttonFrame.primaryAxisSizingMode = "FIXED";
    buttonFrame.counterAxisSizingMode = "FIXED";
    buttonFrame.fills = [];
    const buttonPadding = sizeConfig.dimensions.paddingX;
    buttonFrame.paddingLeft = buttonPadding;
    buttonFrame.paddingRight = buttonPadding;
    buttonFrame.resize(
      buttonPadding * 2 + 16,
      // padding + icon size
      sizeConfig.height
    );
    const borderColorVar = getVariableByName(VAR_NAMES.color.line);
    if (borderColorVar) {
      buttonFrame.strokeLeftWeight = 1;
      buttonFrame.strokeTopWeight = 0;
      buttonFrame.strokeRightWeight = 0;
      buttonFrame.strokeBottomWeight = 0;
      buttonFrame.strokes = [
        {
          type: "SOLID",
          color: COLORS.borderGray
        }
      ];
      let stroke = {
        type: "SOLID",
        color: COLORS.borderGray
      };
      stroke = figma.variables.setBoundVariableForPaint(
        stroke,
        "color",
        borderColorVar
      );
      buttonFrame.strokes = [stroke];
    }
    const iconSize = 16;
    const iconInstance = createIconInstance("ph-clipboard", iconSize);
    if (iconInstance) {
      iconInstance.name = "Icon";
      bindIconColor(iconInstance, VAR_NAMES.text.default);
      buttonFrame.appendChild(iconInstance);
    } else {
      const iconPlaceholder = figma.createRectangle();
      iconPlaceholder.name = "Icon (placeholder)";
      iconPlaceholder.resize(iconSize, iconSize);
      iconPlaceholder.cornerRadius = 2;
      iconPlaceholder.fills = [{ type: "SOLID", color: COLORS.placeholder }];
      buttonFrame.appendChild(iconPlaceholder);
    }
    component.appendChild(buttonFrame);
    return component;
  }
  async function generateClipboardTextComponents(startY) {
    if (startY === void 0) startY = 100;
    const sizes = sizeProp3.values;
    const components = [];
    const rowLabels = [];
    const rowGap = GRID_LAYOUT.rowGap.compact;
    const labelColumnWidth = GRID_LAYOUT.labelColumnWidth.small;
    let currentY = 0;
    for (let i = 0; i < sizes.length; i++) {
      const size = sizes[i];
      const component = await createClipboardTextComponent(size);
      rowLabels.push({ y: currentY, text: "size=" + size });
      component.x = labelColumnWidth;
      component.y = currentY;
      currentY += component.height + rowGap;
      components.push(component);
    }
    const componentSet = figma.combineAsVariants(components, figma.currentPage);
    componentSet.name = "ClipboardText";
    componentSet.description = "ClipboardText component for displaying and copying text";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height;
    const contentYOffset = SECTION_TITLE.height;
    const lightSection = createModeSection(
      figma.currentPage,
      "ClipboardText",
      "light"
    );
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    const darkSection = createModeSection(
      figma.currentPage,
      "ClipboardText",
      "dark"
    );
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + contentYOffset;
    for (const label of rowLabels) {
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.md
        // +8 to vertically center
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (const component of components) {
      const instance = component.createInstance();
      instance.x = component.x + SECTION_PADDING + labelColumnWidth;
      instance.y = component.y + SECTION_PADDING + contentYOffset;
      darkSection.frame.appendChild(instance);
    }
    for (const label of rowLabels) {
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.md
      );
      darkSection.frame.appendChild(labelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2 + contentYOffset;
    lightSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    darkSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logComplete(
      "Generated ClipboardText ComponentSet with " + sizes.length + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }

  // src/generators/code.ts
  var codeProps = component_registry_default.components.Code.props;
  var langProp = codeProps.lang;
  function getPlaceholderText(lang) {
    if (lang === "bash") {
      return "npm install @cloudflare/kumo";
    }
    if (lang === "jsonc") {
      return '{ "key": "value" }';
    }
    if (lang === "css") {
      return ".class { color: blue; }";
    }
    if (lang === "tsx") {
      return "<Button>Click</Button>";
    }
    return 'const hello = "world";';
  }
  async function createCodeComponent(lang) {
    const langDesc = langProp.descriptions[lang] || "";
    const component = figma.createComponent();
    component.name = "lang=" + lang;
    component.description = langDesc;
    component.layoutMode = "HORIZONTAL";
    component.primaryAxisAlignItems = "MIN";
    component.counterAxisAlignItems = "MIN";
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "AUTO";
    component.fills = [];
    const fontSize = FONT_SIZE.base;
    const fontWeight = FALLBACK_VALUES.fontWeight.normal;
    const textNode = await createTextNode(
      getPlaceholderText(lang),
      fontSize,
      fontWeight
    );
    textNode.name = "Text";
    await figma.loadFontAsync({ family: "Roboto Mono", style: "Regular" });
    textNode.fontName = { family: "Roboto Mono", style: "Regular" };
    const labelVar = getVariableByName(VAR_NAMES.text.label);
    if (labelVar) {
      bindTextColorToVariable(textNode, labelVar.id);
    } else {
      const surfaceVar = getVariableByName(VAR_NAMES.text.default);
      if (surfaceVar) {
        bindTextColorToVariable(textNode, surfaceVar.id);
      }
    }
    component.appendChild(textNode);
    return component;
  }
  async function generateCodeComponents(page, startY) {
    if (startY === void 0) startY = 100;
    figma.currentPage = page;
    const langs = langProp.values;
    const components = [];
    const rowLabels = [];
    const rowHeight = 40;
    const labelColumnWidth = 160;
    for (let i = 0; i < langs.length; i++) {
      const lang = langs[i];
      rowLabels.push({
        y: i * rowHeight,
        text: "lang=" + lang
      });
      const component = await createCodeComponent(lang);
      component.x = labelColumnWidth;
      component.y = i * rowHeight;
      components.push(component);
    }
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "Code";
    componentSet.description = "Code component with lang property for displaying code snippets";
    componentSet.layoutMode = "NONE";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height;
    const contentYOffset = SECTION_TITLE.height;
    const lightSection = createModeSection(page, "Code", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    const darkSection = createModeSection(page, "Code", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + contentYOffset;
    for (let li = 0; li < rowLabels.length; li++) {
      const label = rowLabels[li];
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.md
        // +8 to vertically center with text
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (let ci = 0; ci < components.length; ci++) {
      const comp = components[ci];
      const instance = comp.createInstance();
      instance.x = comp.x + SECTION_PADDING + labelColumnWidth;
      instance.y = comp.y + SECTION_PADDING + contentYOffset;
      darkSection.frame.appendChild(instance);
    }
    for (let di = 0; di < rowLabels.length; di++) {
      const darkLabel = rowLabels[di];
      const darkLabelNode = await createRowLabel(
        darkLabel.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + darkLabel.y + 8
      );
      darkSection.frame.appendChild(darkLabelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2 + contentYOffset;
    lightSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    darkSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logComplete(
      "Generated Code ComponentSet with " + components.length + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }
  var CODE_LANGS_EXPORT = langProp.values;
  var codeComponent = component_registry_default.components.Code;
  var codeStyling = codeComponent.styling;

  // src/generators/code-block.ts
  var codeProps2 = component_registry_default.components.Code.props;
  var langProp2 = codeProps2.lang;
  var CODE_BLOCK_WRAPPER_STYLES = "min-w-0 rounded-md border border-kumo-fill bg-kumo-base";
  var CODE_INNER_PADDING = theme_data_default.tailwind.spacing.scale["2.5"];
  function getPlaceholderText2(lang) {
    if (lang === "bash") {
      return "npm install @cloudflare/kumo";
    }
    if (lang === "jsonc") {
      return '{ "key": "value" }';
    }
    if (lang === "css") {
      return ".class { color: blue; }";
    }
    if (lang === "tsx") {
      return "<Button>Click</Button>";
    }
    return 'const hello = "world";';
  }
  async function createCodeBlockComponent(lang) {
    const description = langProp2.descriptions[lang] || "";
    const wrapperStyles = parseTailwindClasses(CODE_BLOCK_WRAPPER_STYLES);
    const component = figma.createComponent();
    component.name = "lang=" + lang;
    component.description = description;
    component.layoutMode = "VERTICAL";
    component.primaryAxisAlignItems = "MIN";
    component.counterAxisAlignItems = "MIN";
    component.paddingLeft = CODE_INNER_PADDING;
    component.paddingRight = CODE_INNER_PADDING;
    component.paddingTop = CODE_INNER_PADDING;
    component.paddingBottom = CODE_INNER_PADDING;
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "AUTO";
    component.cornerRadius = wrapperStyles.borderRadius || FALLBACK_VALUES.borderRadius.medium;
    if (wrapperStyles.fillVariable) {
      const fillVar = getVariableByName(wrapperStyles.fillVariable);
      if (fillVar) {
        bindFillToVariable(component, fillVar.id);
      }
    }
    if (wrapperStyles.strokeVariable) {
      const strokeVar = getVariableByName(wrapperStyles.strokeVariable);
      if (strokeVar) {
        bindStrokeToVariable(component, strokeVar.id, 1);
      }
    }
    const textNode = await createTextNode(getPlaceholderText2(lang), 14, 400);
    textNode.name = "Code";
    await figma.loadFontAsync({ family: "Roboto Mono", style: "Regular" });
    textNode.fontName = { family: "Roboto Mono", style: "Regular" };
    const labelVar = getVariableByName(VAR_NAMES.text.label);
    if (labelVar) {
      bindTextColorToVariable(textNode, labelVar.id);
    } else {
      const surfaceVar = getVariableByName(VAR_NAMES.text.default);
      if (surfaceVar) {
        bindTextColorToVariable(textNode, surfaceVar.id);
      }
    }
    textNode.lineHeight = {
      value: FALLBACK_VALUES.lineHeight.code,
      unit: "PIXELS"
    };
    component.appendChild(textNode);
    return component;
  }
  async function generateCodeBlockComponents(page, startY) {
    if (startY === void 0) startY = 100;
    figma.currentPage = page;
    const langs = langProp2.values;
    const components = [];
    const rowLabels = [];
    const rowGap = 50;
    const labelColumnWidth = 160;
    let currentY = 0;
    for (let i = 0; i < langs.length; i++) {
      const lang = langs[i];
      const component = await createCodeBlockComponent(lang);
      rowLabels.push({ y: currentY, text: "lang=" + lang });
      component.x = labelColumnWidth;
      component.y = currentY;
      currentY = currentY + component.height + rowGap;
      components.push(component);
    }
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "CodeBlock";
    componentSet.description = "CodeBlock component with lang variants";
    componentSet.layoutMode = "NONE";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height;
    const contentYOffset = SECTION_TITLE.height;
    const lightSection = createModeSection(page, "CodeBlock", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    const darkSection = createModeSection(page, "CodeBlock", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + contentYOffset;
    for (let li = 0; li < rowLabels.length; li++) {
      const label = rowLabels[li];
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.md
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (let ci = 0; ci < components.length; ci++) {
      const comp = components[ci];
      const instance = comp.createInstance();
      instance.x = comp.x + SECTION_PADDING + labelColumnWidth;
      instance.y = comp.y + SECTION_PADDING + contentYOffset;
      darkSection.frame.appendChild(instance);
    }
    for (let di = 0; di < rowLabels.length; di++) {
      const darkLabel = rowLabels[di];
      const darkLabelNode = await createRowLabel(
        darkLabel.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + darkLabel.y + 8
      );
      darkSection.frame.appendChild(darkLabelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2 + contentYOffset;
    lightSection.frame.resize(totalWidth, totalHeight);
    darkSection.frame.resize(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logComplete(
      "Generated CodeBlock ComponentSet with " + langs.length + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }

  // src/generators/collapsible.ts
  var collapsibleComponent = component_registry_default.components.Collapsible;
  var collapsibleColors = collapsibleComponent.colors;
  var TRIGGER_BASE_STYLES = "flex items-center gap-1 text-sm text-kumo-link";
  var CONTENT_PANEL_STYLES = "my-2 border-l-2 border-kumo-fill pl-4";
  var OPEN_VALUES = [false, true];
  var STATE_VALUES = ["default", "hover", "focus", "disabled"];
  var STATE_STYLES2 = {
    default: {
      textVariable: VAR_NAMES.text.link
    },
    hover: {
      textVariable: VAR_NAMES.text.link
      // Could add underline or different color on hover
    },
    focus: {
      textVariable: VAR_NAMES.text.link,
      addRing: true
    },
    disabled: {
      textVariable: VAR_NAMES.text.disabled,
      opacity: OPACITY.disabled
    }
  };
  async function createCollapsibleComponent(open, state) {
    const triggerStyles = parseTailwindClasses(TRIGGER_BASE_STYLES);
    const contentStyles = parseTailwindClasses(CONTENT_PANEL_STYLES);
    const component = figma.createComponent();
    component.name = "open=" + open + ", state=" + state;
    component.description = "Collapsible " + (open ? "expanded" : "collapsed") + " in " + state + " state";
    component.layoutMode = "VERTICAL";
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "AUTO";
    component.itemSpacing = theme_data_default.tailwind.spacing.scale["2"];
    component.fills = [];
    const stateStyle = STATE_STYLES2[state] || STATE_STYLES2["default"];
    if (stateStyle.opacity !== void 0) {
      component.opacity = stateStyle.opacity;
    }
    const trigger = figma.createFrame();
    trigger.name = "Trigger";
    trigger.layoutMode = "HORIZONTAL";
    trigger.primaryAxisAlignItems = "CENTER";
    trigger.counterAxisAlignItems = "CENTER";
    trigger.primaryAxisSizingMode = "AUTO";
    trigger.counterAxisSizingMode = "AUTO";
    trigger.itemSpacing = triggerStyles.gap || FALLBACK_VALUES.gap.tight;
    trigger.fills = [];
    trigger.paddingTop = theme_data_default.tailwind.spacing.scale["1"];
    trigger.paddingBottom = theme_data_default.tailwind.spacing.scale["1"];
    trigger.paddingLeft = theme_data_default.tailwind.spacing.scale["1"];
    trigger.paddingRight = theme_data_default.tailwind.spacing.scale["1"];
    trigger.cornerRadius = BORDER_RADIUS.sm;
    if (stateStyle.addRing) {
      const ringVar = getVariableByName(VAR_NAMES.color.brand);
      if (ringVar) {
        bindStrokeToVariable(trigger, ringVar.id, 2);
      }
    }
    const labelText = await createTextNode(
      "Click to expand",
      triggerStyles.fontSize || FALLBACK_VALUES.fontSize,
      400
    );
    labelText.name = "Label";
    const textVar = getVariableByName(
      stateStyle.textVariable || VAR_NAMES.text.link
    );
    if (textVar) {
      bindTextColorToVariable(labelText, textVar.id);
    }
    trigger.appendChild(labelText);
    const chevronIconName = "ph-caret-down";
    const chevron = getButtonIcon(chevronIconName, "sm");
    chevron.name = "Chevron";
    if (open) {
      chevron.rotation = 180;
    }
    const iconColorToken = state === "disabled" ? "text-kumo-inactive" : "text-kumo-link";
    bindIconColor(chevron, iconColorToken);
    trigger.appendChild(chevron);
    component.appendChild(trigger);
    if (open) {
      const contentPanel = figma.createFrame();
      contentPanel.name = "Content";
      contentPanel.layoutMode = "VERTICAL";
      contentPanel.primaryAxisSizingMode = "AUTO";
      contentPanel.counterAxisSizingMode = "AUTO";
      contentPanel.itemSpacing = theme_data_default.tailwind.spacing.scale["4"];
      contentPanel.paddingLeft = contentStyles.paddingX || FALLBACK_VALUES.padding.standard;
      contentPanel.paddingTop = theme_data_default.tailwind.spacing.scale["2"];
      contentPanel.paddingBottom = theme_data_default.tailwind.spacing.scale["2"];
      contentPanel.fills = [];
      const borderVar = getVariableByName(VAR_NAMES.color.line);
      if (borderVar) {
        bindStrokeToVariable(contentPanel, borderVar.id, 2);
        contentPanel.strokeLeftWeight = 2;
        contentPanel.strokeTopWeight = 0;
        contentPanel.strokeRightWeight = 0;
        contentPanel.strokeBottomWeight = 0;
      }
      const contentText = await createTextNode(
        "This is the collapsible content that can be shown or hidden.",
        14,
        400
      );
      contentText.name = "Content Text";
      contentText.layoutSizingHorizontal = "FIXED";
      contentText.resize(280, contentText.height);
      contentText.textAutoResize = "HEIGHT";
      const contentTextVar = getVariableByName(VAR_NAMES.text.default);
      if (contentTextVar) {
        bindTextColorToVariable(contentText, contentTextVar.id);
      }
      contentPanel.appendChild(contentText);
      component.appendChild(contentPanel);
    }
    return component;
  }
  async function generateCollapsibleComponents(startY) {
    if (startY === void 0) startY = 100;
    const components = [];
    const rowLabels = [];
    let columnHeaders = [];
    const componentGapX = 24;
    const componentGapY = 40;
    const headerRowHeight = 24;
    const labelColumnWidth = 120;
    const rowComponents = /* @__PURE__ */ new Map();
    for (let oi = 0; oi < OPEN_VALUES.length; oi++) {
      const open = OPEN_VALUES[oi];
      rowComponents.set(oi, []);
      for (let si = 0; si < STATE_VALUES.length; si++) {
        const state = STATE_VALUES[si];
        const component = await createCollapsibleComponent(open, state);
        rowComponents.get(oi).push(component);
        components.push(component);
      }
    }
    const columnWidths = [];
    const rowHeights = [];
    for (let colIdx = 0; colIdx < STATE_VALUES.length; colIdx++) {
      let maxColWidth = 0;
      for (let rowIdx = 0; rowIdx < OPEN_VALUES.length; rowIdx++) {
        const row = rowComponents.get(rowIdx) || [];
        const comp = row[colIdx];
        if (comp && comp.width > maxColWidth) {
          maxColWidth = comp.width;
        }
      }
      columnWidths.push(maxColWidth);
    }
    for (let rowIdx = 0; rowIdx < OPEN_VALUES.length; rowIdx++) {
      const row = rowComponents.get(rowIdx) || [];
      let maxRowHeight = 0;
      for (let colIdx = 0; colIdx < row.length; colIdx++) {
        const comp = row[colIdx];
        if (comp && comp.height > maxRowHeight) {
          maxRowHeight = comp.height;
        }
      }
      rowHeights.push(maxRowHeight);
    }
    let yOffset = headerRowHeight;
    for (let rowIdx = 0; rowIdx < OPEN_VALUES.length; rowIdx++) {
      const row = rowComponents.get(rowIdx) || [];
      let xOffset = labelColumnWidth;
      const openValue = OPEN_VALUES[rowIdx];
      rowLabels.push({
        y: yOffset,
        text: "open=" + openValue
      });
      for (let colIdx = 0; colIdx < row.length; colIdx++) {
        const comp = row[colIdx];
        comp.x = xOffset;
        comp.y = yOffset;
        if (rowIdx === 0) {
          columnHeaders.push({
            x: xOffset,
            text: "state=" + STATE_VALUES[colIdx]
          });
        }
        xOffset += columnWidths[colIdx] + componentGapX;
      }
      yOffset += rowHeights[rowIdx] + componentGapY;
    }
    const componentSet = figma.combineAsVariants(components, figma.currentPage);
    componentSet.name = "Collapsible";
    componentSet.description = "Collapsible component with open and state properties. Use to show/hide content with an animated chevron indicator.";
    componentSet.layoutMode = "NONE";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height + headerRowHeight;
    const contentYOffset = SECTION_TITLE.height;
    const lightSection = createModeSection(
      figma.currentPage,
      "Collapsible",
      "light"
    );
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    const darkSection = createModeSection(
      figma.currentPage,
      "Collapsible",
      "dark"
    );
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + headerRowHeight + contentYOffset;
    await createColumnHeaders(
      columnHeaders.map(function(h) {
        return { x: h.x + SECTION_PADDING, text: h.text };
      }),
      SECTION_PADDING + contentYOffset,
      lightSection.frame
    );
    for (let li = 0; li < rowLabels.length; li++) {
      const label = rowLabels[li];
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.md
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (let k = 0; k < components.length; k++) {
      const origComp = components[k];
      const instance = origComp.createInstance();
      instance.x = origComp.x + SECTION_PADDING + labelColumnWidth;
      instance.y = origComp.y + SECTION_PADDING + headerRowHeight + contentYOffset;
      darkSection.frame.appendChild(instance);
    }
    await createColumnHeaders(
      columnHeaders.map(function(h) {
        return { x: h.x + SECTION_PADDING, text: h.text };
      }),
      SECTION_PADDING + contentYOffset,
      darkSection.frame
    );
    for (let di = 0; di < rowLabels.length; di++) {
      const darkLabel = rowLabels[di];
      const darkLabelNode = await createRowLabel(
        darkLabel.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + darkLabel.y + 8
      );
      darkSection.frame.appendChild(darkLabelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2 + contentYOffset;
    lightSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    darkSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logComplete(
      "Generated Collapsible ComponentSet with " + components.length + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }

  // src/generators/command-palette.ts
  var COMPONENT_CLASSES = {
    // Container: "flex max-h-[60vh] flex-col overflow-hidden rounded-lg bg-kumo-elevated"
    container: "rounded-lg bg-kumo-elevated",
    // Dialog popup: "fixed top-[10vh] left-1/2 w-full max-w-2xl -translate-x-1/2 overflow-hidden rounded-lg"
    dialog: "max-w-2xl rounded-lg",
    // Input header: "flex items-center gap-3 bg-kumo-base px-4 py-3"
    inputHeader: "gap-3 bg-kumo-base px-4 py-3",
    // Search icon: "h-4 w-4 text-kumo-subtle"
    searchIcon: "h-4 w-4 text-kumo-subtle",
    // Input: "flex-1 border-none bg-transparent text-base placeholder:text-kumo-subtle"
    input: "text-base",
    // List: "z-10 min-h-0 flex-1 overflow-y-auto rounded-b-lg bg-kumo-base px-2 py-2 ring-1 ring-kumo-line"
    list: "rounded-b-lg bg-kumo-base px-2 py-2 ring-1 ring-kumo-line",
    // Group: "space-y-0.5"
    group: "space-y-0.5",
    // Group label: "mb-2 px-2 pt-1 text-xs font-semibold text-kumo-subtle"
    groupLabel: "px-2 pt-1 text-xs font-semibold text-kumo-subtle",
    // Item: "flex w-full items-center gap-3 px-2 py-1.5 text-left cursor-pointer data-[highlighted]:bg-kumo-overlay rounded-lg"
    item: "gap-3 px-2 py-1.5 rounded-lg",
    itemHighlighted: "bg-kumo-overlay",
    // ResultItem icon container: "flex flex-shrink-0 items-center text-kumo-subtle"
    resultIcon: "text-kumo-subtle",
    // ResultItem title: "text-base text-kumo-default"
    resultTitle: "text-base text-kumo-default",
    // ResultItem breadcrumb separator: "h-3 w-3 flex-shrink-0 text-kumo-subtle"
    breadcrumbSeparator: "h-3 w-3 text-kumo-subtle",
    // ResultItem arrow: "h-4 w-4 flex-shrink-0 text-kumo-subtle opacity-0 transition-opacity group-data-[highlighted]:opacity-100"
    resultArrow: "h-4 w-4 text-kumo-subtle",
    // External icon: "h-3.5 w-3.5 flex-shrink-0 text-kumo-subtle"
    externalIcon: "h-3.5 w-3.5 text-kumo-subtle",
    // Empty state: "p-8 text-center text-kumo-subtle"
    empty: "p-8 text-kumo-subtle",
    // Loading: "flex items-center justify-center p-8"
    loading: "p-8",
    // Footer: "flex items-center justify-between rounded-b-lg bg-kumo-elevated px-4 py-3 text-xs text-kumo-subtle"
    footer: "rounded-b-lg bg-kumo-elevated px-4 py-3 text-xs text-kumo-subtle",
    // Highlight mark: "rounded-sm bg-kumo-warning/50 text-kumo-default"
    highlightMark: "rounded-sm bg-kumo-warning/50 text-kumo-default"
  };
  var CONFIG = {
    // max-w-2xl = 42rem = 672px (from Tailwind defaults)
    width: 42 * 16,
    // 672px
    // Approximate max height for Figma representation
    maxHeight: 400,
    // py-3 = 12px * 2 + icon height
    inputHeight: (theme_data_default.tailwind.spacing.scale["3"] || 12) * 2 + (theme_data_default.tailwind.spacing.scale["4"] || 16),
    // py-3 = 12px * 2 + text
    footerHeight: (theme_data_default.tailwind.spacing.scale["3"] || 12) * 2 + (theme_data_default.kumo.fontSize.xs || 12),
    // py-1.5 = 6px * 2 + content
    itemHeight: (theme_data_default.tailwind.spacing.scale["1.5"] || 6) * 2 + (theme_data_default.kumo.fontSize.base || 14),
    // text-xs + pt-1 + mb-2
    groupLabelHeight: (theme_data_default.kumo.fontSize.xs || 12) + (theme_data_default.tailwind.spacing.scale["1"] || 4) + (theme_data_default.tailwind.spacing.scale["2"] || 8)
  };
  async function createInputHeader() {
    const styles = parseTailwindClasses(COMPONENT_CLASSES.inputHeader);
    const header = figma.createFrame();
    header.name = "Input Header";
    header.layoutMode = "HORIZONTAL";
    header.primaryAxisAlignItems = "CENTER";
    header.counterAxisAlignItems = "CENTER";
    header.primaryAxisSizingMode = "AUTO";
    header.counterAxisSizingMode = "AUTO";
    header.paddingLeft = styles.paddingX || FALLBACK_VALUES.padding.standard;
    header.paddingRight = styles.paddingX || FALLBACK_VALUES.padding.standard;
    header.paddingTop = styles.paddingY || FALLBACK_VALUES.padding.horizontal;
    header.paddingBottom = styles.paddingY || FALLBACK_VALUES.padding.horizontal;
    header.itemSpacing = styles.gap || SPACING.lg;
    if (styles.fillVariable) {
      const bgVar = getVariableByName(styles.fillVariable);
      if (bgVar) {
        bindFillToVariable(header, bgVar.id);
      }
    }
    const searchIcon = getButtonIcon("ph-magnifying-glass", "sm");
    searchIcon.name = "Search Icon";
    bindIconColor(searchIcon, "text-kumo-subtle");
    header.appendChild(searchIcon);
    const inputStyles = parseTailwindClasses(COMPONENT_CLASSES.input);
    const placeholder = await createTextNode(
      "Search...",
      inputStyles.fontSize || FONT_SIZE.base,
      FALLBACK_VALUES.fontWeight.normal
    );
    placeholder.name = "Placeholder";
    placeholder.layoutGrow = 1;
    const mutedVar = getVariableByName(VAR_NAMES.text.subtle);
    if (mutedVar) {
      bindTextColorToVariable(placeholder, mutedVar.id);
    }
    header.appendChild(placeholder);
    return header;
  }
  async function createResultItem(title, highlighted = false, showArrow = true, breadcrumbs, iconName = "ph-file") {
    const styles = parseTailwindClasses(COMPONENT_CLASSES.item);
    const item = figma.createFrame();
    item.name = highlighted ? "Result Item (highlighted)" : "Result Item";
    item.layoutMode = "HORIZONTAL";
    item.primaryAxisAlignItems = "CENTER";
    item.counterAxisAlignItems = "CENTER";
    item.primaryAxisSizingMode = "AUTO";
    item.counterAxisSizingMode = "AUTO";
    item.paddingLeft = styles.paddingX || SPACING.base;
    item.paddingRight = styles.paddingX || SPACING.base;
    item.paddingTop = styles.paddingY || SPACING.sm;
    item.paddingBottom = styles.paddingY || SPACING.sm;
    item.itemSpacing = styles.gap || SPACING.lg;
    item.cornerRadius = styles.borderRadius || BORDER_RADIUS.lg;
    if (highlighted) {
      const highlightStyles = parseTailwindClasses(
        COMPONENT_CLASSES.itemHighlighted
      );
      if (highlightStyles.fillVariable) {
        const bgVar = getVariableByName(highlightStyles.fillVariable);
        if (bgVar) {
          bindFillToVariable(item, bgVar.id);
        }
      }
    } else {
      item.fills = [];
    }
    const icon = getButtonIcon(iconName, "sm");
    icon.name = "Icon";
    bindIconColor(icon, "text-kumo-subtle");
    item.appendChild(icon);
    const contentWrapper = figma.createFrame();
    contentWrapper.name = "Content";
    contentWrapper.layoutMode = "HORIZONTAL";
    contentWrapper.counterAxisAlignItems = "CENTER";
    contentWrapper.primaryAxisSizingMode = "AUTO";
    contentWrapper.counterAxisSizingMode = "AUTO";
    contentWrapper.itemSpacing = SPACING.base;
    contentWrapper.fills = [];
    if (breadcrumbs && breadcrumbs.length > 0) {
      for (const crumb of breadcrumbs) {
        const crumbText = await createTextNode(
          crumb,
          FONT_SIZE.base,
          FALLBACK_VALUES.fontWeight.normal
        );
        crumbText.name = "Breadcrumb";
        const surfaceVar = getVariableByName(VAR_NAMES.text.default);
        if (surfaceVar) {
          bindTextColorToVariable(crumbText, surfaceVar.id);
        }
        contentWrapper.appendChild(crumbText);
        const separator = getButtonIcon("ph-caret-right", "xs");
        separator.name = "Separator";
        bindIconColor(separator, "text-kumo-subtle");
        contentWrapper.appendChild(separator);
      }
    }
    const titleStyles = parseTailwindClasses(COMPONENT_CLASSES.resultTitle);
    const titleText = await createTextNode(
      title,
      titleStyles.fontSize || FONT_SIZE.base,
      FALLBACK_VALUES.fontWeight.normal
    );
    titleText.name = "Title";
    if (titleStyles.textVariable) {
      const textVar = getVariableByName(titleStyles.textVariable);
      if (textVar) {
        bindTextColorToVariable(titleText, textVar.id);
      }
    }
    contentWrapper.appendChild(titleText);
    item.appendChild(contentWrapper);
    contentWrapper.layoutSizingHorizontal = "FILL";
    if (showArrow && highlighted) {
      const arrow = getButtonIcon("ph-arrow-right", "sm");
      arrow.name = "Arrow";
      bindIconColor(arrow, "text-kumo-subtle");
      item.appendChild(arrow);
    }
    return item;
  }
  async function createGroupLabel(text) {
    const styles = parseTailwindClasses(COMPONENT_CLASSES.groupLabel);
    const wrapper = figma.createFrame();
    wrapper.name = "Group Label";
    wrapper.layoutMode = "HORIZONTAL";
    wrapper.primaryAxisSizingMode = "AUTO";
    wrapper.counterAxisSizingMode = "AUTO";
    wrapper.paddingLeft = styles.paddingX || SPACING.base;
    wrapper.paddingRight = styles.paddingX || SPACING.base;
    wrapper.paddingTop = SPACING.xs;
    wrapper.fills = [];
    const label = await createTextNode(
      text,
      styles.fontSize || FONT_SIZE.xs,
      styles.fontWeight || FALLBACK_VALUES.fontWeight.semiBold
    );
    label.name = "Label Text";
    if (styles.textVariable) {
      const labelVar = getVariableByName(styles.textVariable);
      if (labelVar) {
        bindTextColorToVariable(label, labelVar.id);
      }
    }
    wrapper.appendChild(label);
    return wrapper;
  }
  async function createResultsList() {
    const styles = parseTailwindClasses(COMPONENT_CLASSES.list);
    const list = figma.createFrame();
    list.name = "Results List";
    list.layoutMode = "VERTICAL";
    list.primaryAxisSizingMode = "AUTO";
    list.counterAxisSizingMode = "AUTO";
    list.paddingLeft = styles.paddingX || SPACING.base;
    list.paddingRight = styles.paddingX || SPACING.base;
    list.paddingTop = styles.paddingY || SPACING.base;
    list.paddingBottom = styles.paddingY || SPACING.base;
    list.itemSpacing = theme_data_default.tailwind.spacing.scale["3"] || 12;
    if (styles.fillVariable) {
      const bgVar = getVariableByName(styles.fillVariable);
      if (bgVar) {
        bindFillToVariable(list, bgVar.id);
      }
    }
    list.cornerRadius = 0;
    const group1Frame = figma.createFrame();
    group1Frame.name = "Group: Recent";
    group1Frame.layoutMode = "VERTICAL";
    group1Frame.primaryAxisSizingMode = "AUTO";
    group1Frame.counterAxisSizingMode = "AUTO";
    group1Frame.itemSpacing = theme_data_default.tailwind.spacing.scale["0.5"] || 2;
    group1Frame.fills = [];
    const groupLabel1 = await createGroupLabel("Recent");
    group1Frame.appendChild(groupLabel1);
    groupLabel1.layoutSizingHorizontal = "FILL";
    const item1 = await createResultItem(
      "Dashboard",
      true,
      true,
      void 0,
      "ph-squares-four"
    );
    group1Frame.appendChild(item1);
    item1.layoutSizingHorizontal = "FILL";
    const item2 = await createResultItem(
      "Settings",
      false,
      true,
      void 0,
      "ph-gear"
    );
    group1Frame.appendChild(item2);
    item2.layoutSizingHorizontal = "FILL";
    list.appendChild(group1Frame);
    group1Frame.layoutSizingHorizontal = "FILL";
    const group2Frame = figma.createFrame();
    group2Frame.name = "Group: Navigation";
    group2Frame.layoutMode = "VERTICAL";
    group2Frame.primaryAxisSizingMode = "AUTO";
    group2Frame.counterAxisSizingMode = "AUTO";
    group2Frame.itemSpacing = theme_data_default.tailwind.spacing.scale["0.5"] || 2;
    group2Frame.fills = [];
    const groupLabel2 = await createGroupLabel("Navigation");
    group2Frame.appendChild(groupLabel2);
    groupLabel2.layoutSizingHorizontal = "FILL";
    const itemWithBreadcrumbs = await createResultItem(
      "VPC",
      false,
      true,
      ["Compute", "Workers"],
      "ph-cloud"
    );
    group2Frame.appendChild(itemWithBreadcrumbs);
    itemWithBreadcrumbs.layoutSizingHorizontal = "FILL";
    list.appendChild(group2Frame);
    group2Frame.layoutSizingHorizontal = "FILL";
    return list;
  }
  async function createKeyboardHint(key, label) {
    const hint = figma.createFrame();
    hint.name = `Hint: ${label}`;
    hint.layoutMode = "HORIZONTAL";
    hint.primaryAxisSizingMode = "AUTO";
    hint.counterAxisSizingMode = "AUTO";
    hint.counterAxisAlignItems = "CENTER";
    hint.itemSpacing = SPACING.base;
    hint.fills = [];
    const kbd = figma.createFrame();
    kbd.name = "Key";
    kbd.layoutMode = "HORIZONTAL";
    kbd.primaryAxisSizingMode = "AUTO";
    kbd.counterAxisSizingMode = "AUTO";
    kbd.primaryAxisAlignItems = "CENTER";
    kbd.counterAxisAlignItems = "CENTER";
    kbd.paddingLeft = SPACING.sm;
    kbd.paddingRight = SPACING.sm;
    kbd.paddingTop = SPACING.xs;
    kbd.paddingBottom = SPACING.xs;
    kbd.cornerRadius = BORDER_RADIUS.sm;
    const bgVar = getVariableByName(VAR_NAMES.color.base);
    if (bgVar) {
      bindFillToVariable(kbd, bgVar.id);
    }
    const borderVar = getVariableByName(VAR_NAMES.color.line);
    if (borderVar) {
      bindStrokeToVariable(kbd, borderVar.id, 1);
    }
    const keyText = await createTextNode(
      key,
      10,
      FALLBACK_VALUES.fontWeight.normal
    );
    keyText.name = "Key Text";
    const keyTextVar = getVariableByName(VAR_NAMES.text.strong);
    if (keyTextVar) {
      bindTextColorToVariable(keyText, keyTextVar.id);
    }
    kbd.appendChild(keyText);
    hint.appendChild(kbd);
    const labelText = await createTextNode(
      label,
      FONT_SIZE.xs,
      FALLBACK_VALUES.fontWeight.normal
    );
    labelText.name = "Label";
    const labelTextVar = getVariableByName(VAR_NAMES.text.strong);
    if (labelTextVar) {
      bindTextColorToVariable(labelText, labelTextVar.id);
    }
    hint.appendChild(labelText);
    return hint;
  }
  async function createFooter() {
    const styles = parseTailwindClasses(COMPONENT_CLASSES.footer);
    const footer = figma.createFrame();
    footer.name = "Footer";
    footer.layoutMode = "HORIZONTAL";
    footer.primaryAxisAlignItems = "SPACE_BETWEEN";
    footer.counterAxisAlignItems = "CENTER";
    footer.primaryAxisSizingMode = "AUTO";
    footer.counterAxisSizingMode = "AUTO";
    footer.paddingLeft = styles.paddingX || FALLBACK_VALUES.padding.standard;
    footer.paddingRight = styles.paddingX || FALLBACK_VALUES.padding.standard;
    footer.paddingTop = styles.paddingY || FALLBACK_VALUES.padding.horizontal;
    footer.paddingBottom = styles.paddingY || FALLBACK_VALUES.padding.horizontal;
    footer.topLeftRadius = 0;
    footer.topRightRadius = 0;
    footer.bottomLeftRadius = BORDER_RADIUS.lg;
    footer.bottomRightRadius = BORDER_RADIUS.lg;
    if (styles.fillVariable) {
      const bgVar = getVariableByName(styles.fillVariable);
      if (bgVar) {
        bindFillToVariable(footer, bgVar.id);
      }
    }
    const navigateHint = await createKeyboardHint("\u2191\u2193", "Navigate");
    footer.appendChild(navigateHint);
    const selectHint = await createKeyboardHint("\u21B5", "Select");
    footer.appendChild(selectHint);
    return footer;
  }
  async function createCommandPaletteComponent() {
    const containerStyles = parseTailwindClasses(COMPONENT_CLASSES.container);
    const component = figma.createComponent();
    component.name = "CommandPalette";
    component.description = "Command palette for search and navigation. Compound component with Input, List, Groups, Items, and Footer sub-components. Use for global search, command menus, and quick actions.";
    component.layoutMode = "VERTICAL";
    component.primaryAxisSizingMode = "FIXED";
    component.counterAxisSizingMode = "FIXED";
    component.resize(CONFIG.width, CONFIG.maxHeight);
    component.itemSpacing = 0;
    component.cornerRadius = containerStyles.borderRadius || BORDER_RADIUS.lg;
    component.clipsContent = true;
    if (containerStyles.fillVariable) {
      const bgVar = getVariableByName(containerStyles.fillVariable);
      if (bgVar) {
        bindFillToVariable(component, bgVar.id);
      }
    }
    component.effects = [
      {
        type: "DROP_SHADOW",
        color: { r: 0, g: 0, b: 0, a: SHADOWS.dialog.opacity },
        offset: { x: SHADOWS.dialog.offsetX, y: SHADOWS.dialog.offsetY },
        radius: SHADOWS.dialog.blur,
        spread: SHADOWS.dialog.spread,
        visible: true,
        blendMode: "NORMAL"
      }
    ];
    const inputHeader = await createInputHeader();
    component.appendChild(inputHeader);
    inputHeader.layoutSizingHorizontal = "FILL";
    const resultsList = await createResultsList();
    component.appendChild(resultsList);
    resultsList.layoutSizingHorizontal = "FILL";
    resultsList.layoutSizingVertical = "FILL";
    const footer = await createFooter();
    component.appendChild(footer);
    footer.layoutSizingHorizontal = "FILL";
    return component;
  }
  async function generateCommandPaletteComponents(page, startY) {
    if (startY === void 0) startY = 100;
    figma.currentPage = page;
    const component = await createCommandPaletteComponent();
    const contentWidth = component.width;
    const contentHeight = component.height;
    const lightSection = createModeSection(page, "CommandPalette", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + 40
      // Extra for title
    );
    const darkSection = createModeSection(page, "CommandPalette", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + 40
    );
    lightSection.frame.appendChild(component);
    component.x = SECTION_PADDING;
    component.y = SECTION_PADDING + 40;
    const darkInstance = component.createInstance();
    darkInstance.x = SECTION_PADDING;
    darkInstance.y = SECTION_PADDING + 40;
    darkSection.frame.appendChild(darkInstance);
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2 + 40;
    lightSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    darkSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logComplete("Generated CommandPalette component (light + dark)");
    return startY + totalHeight + SECTION_GAP;
  }

  // src/generators/combobox.ts
  var comboboxComponent = component_registry_default.components.Combobox;
  var TRIGGER_BASE_STYLES2 = "bg-kumo-control ring ring-kumo-line rounded-lg";
  var DROPDOWN_PANEL_STYLES = "bg-kumo-base border border-kumo-line";
  var FALLBACK_COMBOBOX_CONFIG = {
    trigger: {
      width: 280,
      // FIGMA-SPECIFIC: Layout width for Figma canvas display
      height: FALLBACK_VALUES.height.base,
      // h-9 = 36px
      borderRadius: BORDER_RADIUS.lg,
      // rounded-lg = 8px
      paddingX: theme_data_default.tailwind.spacing.scale["3"],
      // px-3 = 12px
      itemSpacing: theme_data_default.tailwind.spacing.scale["2"]
      // gap-2 = 8px
    },
    dropdown: {
      width: 280,
      // FIGMA-SPECIFIC: Layout width for Figma canvas display
      height: 120,
      // FIGMA-SPECIFIC: Fixed height for display (shows 3-4 items)
      borderRadius: BORDER_RADIUS.lg,
      // rounded-lg = 8px
      paddingY: theme_data_default.tailwind.spacing.scale["1"],
      // py-1 = 4px
      itemHeight: theme_data_default.tailwind.spacing.scale["8"],
      // h-8 = 32px
      itemPaddingX: theme_data_default.tailwind.spacing.scale["3"],
      // px-3 = 12px
      itemPaddingY: theme_data_default.tailwind.spacing.scale["2"]
      // py-2 = 8px
    },
    label: {
      fontSize: FONT_SIZE.base,
      // text-base = 14px from theme-kumo.css
      fontWeight: FALLBACK_VALUES.fontWeight.medium
      // font-medium = 500
    },
    placeholder: {
      fontSize: FONT_SIZE.lg,
      // text-lg = 16px from theme-kumo.css
      fontWeight: FALLBACK_VALUES.fontWeight.normal
      // font-normal = 400
    },
    description: {
      fontSize: FONT_SIZE.xs,
      // text-xs = 12px from theme-kumo.css
      fontWeight: FALLBACK_VALUES.fontWeight.normal
      // font-normal = 400
    },
    item: {
      fontSize: FONT_SIZE.base,
      // text-base = 14px from theme-kumo.css
      fontWeight: FALLBACK_VALUES.fontWeight.normal
      // font-normal = 400
    }
  };
  var VARIANT_VALUES = ["default", "withLabel", "withError"];
  var OPEN_VALUES2 = [false, true];
  var STATE_VALUES2 = ["default", "focus", "disabled"];
  var STATE_STYLES3 = {
    default: {
      ringVariable: VAR_NAMES.color.line
    },
    focus: {
      ringVariable: VAR_NAMES.color.brand
    },
    disabled: {
      ringVariable: VAR_NAMES.color.line,
      opacity: OPACITY.disabled
    }
  };
  var VARIANT_CONFIG = {
    default: {},
    withLabel: {
      label: "Country",
      description: "Select your country of residence"
    },
    withError: {
      label: "Subscription Plan",
      errorMessage: "Please select a plan to continue",
      useErrorRing: true
    }
  };
  async function createComboboxComponent(variant, open, state) {
    const _triggerStyles = parseTailwindClasses(TRIGGER_BASE_STYLES2);
    const _dropdownStyles = parseTailwindClasses(DROPDOWN_PANEL_STYLES);
    const variantConfig = VARIANT_CONFIG[variant] || VARIANT_CONFIG["default"];
    const component = figma.createComponent();
    component.name = "variant=" + variant + ", open=" + open + ", state=" + state;
    component.description = "Combobox " + variant + " " + (open ? "open" : "closed") + " in " + state + " state";
    component.layoutMode = "VERTICAL";
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "AUTO";
    component.counterAxisAlignItems = "MIN";
    component.itemSpacing = 4;
    component.fills = [];
    const stateStyle = STATE_STYLES3[state] || STATE_STYLES3["default"];
    if (stateStyle.opacity !== void 0) {
      component.opacity = stateStyle.opacity;
    }
    if (variantConfig.label) {
      const labelText = await createTextNode(
        variantConfig.label,
        FALLBACK_COMBOBOX_CONFIG.label.fontSize,
        FALLBACK_COMBOBOX_CONFIG.label.fontWeight
      );
      labelText.name = "Label";
      labelText.textAutoResize = "WIDTH_AND_HEIGHT";
      const labelVar = getVariableByName(VAR_NAMES.text.strong);
      if (labelVar) {
        bindTextColorToVariable(labelText, labelVar.id);
      }
      component.appendChild(labelText);
    }
    const trigger = figma.createFrame();
    trigger.name = "TriggerInput";
    trigger.layoutMode = "HORIZONTAL";
    trigger.primaryAxisAlignItems = "SPACE_BETWEEN";
    trigger.counterAxisAlignItems = "CENTER";
    trigger.primaryAxisSizingMode = "FIXED";
    trigger.counterAxisSizingMode = "FIXED";
    trigger.resize(
      FALLBACK_COMBOBOX_CONFIG.trigger.width,
      FALLBACK_COMBOBOX_CONFIG.trigger.height
    );
    trigger.itemSpacing = FALLBACK_COMBOBOX_CONFIG.trigger.itemSpacing;
    trigger.paddingLeft = FALLBACK_COMBOBOX_CONFIG.trigger.paddingX;
    trigger.paddingRight = FALLBACK_COMBOBOX_CONFIG.trigger.paddingX;
    trigger.paddingTop = 0;
    trigger.paddingBottom = 0;
    trigger.cornerRadius = FALLBACK_COMBOBOX_CONFIG.trigger.borderRadius;
    const bgVar = getVariableByName(VAR_NAMES.color.control);
    if (bgVar) {
      bindFillToVariable(trigger, bgVar.id);
    }
    let ringVarName = variantConfig.useErrorRing ? VAR_NAMES.color.danger : stateStyle.ringVariable || VAR_NAMES.color.line;
    const ringVar = getVariableByName(ringVarName);
    if (ringVar) {
      bindStrokeToVariable(trigger, ringVar.id, 1);
    }
    const placeholderText = await createTextNode(
      "Select item...",
      FALLBACK_COMBOBOX_CONFIG.placeholder.fontSize,
      FALLBACK_COMBOBOX_CONFIG.placeholder.fontWeight
    );
    placeholderText.name = "Placeholder";
    placeholderText.textAutoResize = "WIDTH_AND_HEIGHT";
    const mutedVar = getVariableByName(VAR_NAMES.text.subtle);
    if (mutedVar) {
      bindTextColorToVariable(placeholderText, mutedVar.id);
    }
    trigger.appendChild(placeholderText);
    const chevronIconName = "ph-caret-up-down";
    const chevron = getButtonIcon(chevronIconName, "sm");
    chevron.name = "Chevron";
    const iconColorToken = state === "disabled" ? "text-kumo-inactive" : "text-kumo-default";
    bindIconColor(chevron, iconColorToken);
    trigger.appendChild(chevron);
    component.appendChild(trigger);
    if (variantConfig.description) {
      const descText = await createTextNode(
        variantConfig.description,
        FALLBACK_COMBOBOX_CONFIG.description.fontSize,
        FALLBACK_COMBOBOX_CONFIG.description.fontWeight
      );
      descText.name = "Description";
      descText.textAutoResize = "WIDTH_AND_HEIGHT";
      const descVar = getVariableByName(VAR_NAMES.text.subtle);
      if (descVar) {
        bindTextColorToVariable(descText, descVar.id);
      }
      component.appendChild(descText);
    }
    if (variantConfig.errorMessage) {
      const errorText = await createTextNode(
        variantConfig.errorMessage,
        FALLBACK_COMBOBOX_CONFIG.description.fontSize,
        FALLBACK_COMBOBOX_CONFIG.description.fontWeight
      );
      errorText.name = "Error";
      errorText.textAutoResize = "WIDTH_AND_HEIGHT";
      const errorVar = getVariableByName(VAR_NAMES.text.danger);
      if (errorVar) {
        bindTextColorToVariable(errorText, errorVar.id);
      }
      component.appendChild(errorText);
    }
    if (open) {
      const dropdownPanel = figma.createFrame();
      dropdownPanel.name = "Dropdown";
      dropdownPanel.layoutMode = "VERTICAL";
      dropdownPanel.primaryAxisSizingMode = "FIXED";
      dropdownPanel.counterAxisSizingMode = "AUTO";
      dropdownPanel.resize(
        FALLBACK_COMBOBOX_CONFIG.dropdown.width,
        FALLBACK_COMBOBOX_CONFIG.dropdown.height
      );
      dropdownPanel.itemSpacing = 0;
      dropdownPanel.paddingLeft = 0;
      dropdownPanel.paddingRight = 0;
      dropdownPanel.paddingTop = FALLBACK_COMBOBOX_CONFIG.dropdown.paddingY;
      dropdownPanel.paddingBottom = FALLBACK_COMBOBOX_CONFIG.dropdown.paddingY;
      dropdownPanel.cornerRadius = FALLBACK_COMBOBOX_CONFIG.dropdown.borderRadius;
      const dropdownBgVar = getVariableByName(VAR_NAMES.color.control);
      if (dropdownBgVar) {
        bindFillToVariable(dropdownPanel, dropdownBgVar.id);
      }
      const borderVar = getVariableByName(VAR_NAMES.color.line);
      if (borderVar) {
        bindStrokeToVariable(dropdownPanel, borderVar.id, 1);
      }
      const itemLabels = ["Option 1", "Option 2", "Option 3"];
      for (let i = 0; i < itemLabels.length; i++) {
        const itemFrame = figma.createFrame();
        itemFrame.name = "Item " + (i + 1);
        itemFrame.layoutMode = "HORIZONTAL";
        itemFrame.primaryAxisAlignItems = "MIN";
        itemFrame.counterAxisAlignItems = "CENTER";
        itemFrame.primaryAxisSizingMode = "FIXED";
        itemFrame.counterAxisSizingMode = "AUTO";
        itemFrame.resize(
          FALLBACK_COMBOBOX_CONFIG.dropdown.width,
          FALLBACK_COMBOBOX_CONFIG.dropdown.itemHeight
        );
        itemFrame.itemSpacing = theme_data_default.tailwind.spacing.scale["2"];
        itemFrame.paddingLeft = FALLBACK_COMBOBOX_CONFIG.dropdown.itemPaddingX;
        itemFrame.paddingRight = FALLBACK_COMBOBOX_CONFIG.dropdown.itemPaddingX;
        itemFrame.paddingTop = FALLBACK_COMBOBOX_CONFIG.dropdown.itemPaddingY;
        itemFrame.paddingBottom = FALLBACK_COMBOBOX_CONFIG.dropdown.itemPaddingY;
        itemFrame.fills = [];
        if (i === 1) {
          const accentVar = getVariableByName(VAR_NAMES.color.control);
          if (accentVar) {
            bindFillToVariable(itemFrame, accentVar.id);
          }
        }
        const itemText = await createTextNode(
          itemLabels[i],
          FALLBACK_COMBOBOX_CONFIG.item.fontSize,
          FALLBACK_COMBOBOX_CONFIG.item.fontWeight
        );
        itemText.name = "Label";
        itemText.textAutoResize = "WIDTH_AND_HEIGHT";
        const textVar = getVariableByName(VAR_NAMES.text.default);
        if (textVar) {
          bindTextColorToVariable(itemText, textVar.id);
        }
        itemFrame.appendChild(itemText);
        dropdownPanel.appendChild(itemFrame);
      }
      component.appendChild(dropdownPanel);
    }
    return component;
  }
  async function generateComboboxComponents(startY) {
    if (startY === void 0) startY = 100;
    const components = [];
    const rowLabels = [];
    let columnHeaders = [];
    const componentGapX = 24;
    const componentGapY = 40;
    const headerRowHeight = 24;
    const labelColumnWidth = 150;
    const rowComponents = /* @__PURE__ */ new Map();
    for (let vi = 0; vi < VARIANT_VALUES.length; vi++) {
      const variant = VARIANT_VALUES[vi];
      rowComponents.set(vi, []);
      for (let oi = 0; oi < OPEN_VALUES2.length; oi++) {
        const open = OPEN_VALUES2[oi];
        for (let si = 0; si < STATE_VALUES2.length; si++) {
          const state = STATE_VALUES2[si];
          const component = await createComboboxComponent(variant, open, state);
          rowComponents.get(vi).push(component);
          components.push(component);
        }
      }
    }
    const columnWidths = [];
    const rowHeights = [];
    const numColumns = OPEN_VALUES2.length * STATE_VALUES2.length;
    for (let colIdx = 0; colIdx < numColumns; colIdx++) {
      let maxColWidth = 0;
      for (let rowIdx = 0; rowIdx < VARIANT_VALUES.length; rowIdx++) {
        const row = rowComponents.get(rowIdx) || [];
        const comp = row[colIdx];
        if (comp && comp.width > maxColWidth) {
          maxColWidth = comp.width;
        }
      }
      columnWidths.push(maxColWidth);
    }
    for (let rowIdx = 0; rowIdx < VARIANT_VALUES.length; rowIdx++) {
      const row = rowComponents.get(rowIdx) || [];
      let maxRowHeight = 0;
      for (let colIdx = 0; colIdx < row.length; colIdx++) {
        const comp = row[colIdx];
        if (comp && comp.height > maxRowHeight) {
          maxRowHeight = comp.height;
        }
      }
      rowHeights.push(maxRowHeight);
    }
    let yOffset = headerRowHeight;
    for (let rowIdx = 0; rowIdx < VARIANT_VALUES.length; rowIdx++) {
      const row = rowComponents.get(rowIdx) || [];
      let xOffset = labelColumnWidth;
      const variantValue = VARIANT_VALUES[rowIdx];
      rowLabels.push({
        y: yOffset,
        text: "variant=" + variantValue
      });
      for (let colIdx = 0; colIdx < row.length; colIdx++) {
        const comp = row[colIdx];
        comp.x = xOffset;
        comp.y = yOffset;
        if (rowIdx === 0) {
          const openIdx = Math.floor(colIdx / STATE_VALUES2.length);
          const stateIdx = colIdx % STATE_VALUES2.length;
          const openVal = OPEN_VALUES2[openIdx];
          const stateVal = STATE_VALUES2[stateIdx];
          columnHeaders.push({
            x: xOffset,
            text: "open=" + openVal + ", state=" + stateVal
          });
        }
        xOffset += columnWidths[colIdx] + componentGapX;
      }
      yOffset += rowHeights[rowIdx] + componentGapY;
    }
    const componentSet = figma.combineAsVariants(components, figma.currentPage);
    componentSet.name = "Combobox";
    componentSet.description = "Combobox component with variant, open, and state properties. Use for searchable select dropdowns with filtering.";
    componentSet.layoutMode = "NONE";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height + headerRowHeight;
    const contentYOffset = SECTION_TITLE.height;
    const lightSection = createModeSection(
      figma.currentPage,
      "Combobox",
      "light"
    );
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    const darkSection = createModeSection(figma.currentPage, "Combobox", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + headerRowHeight + contentYOffset;
    await createColumnHeaders(
      columnHeaders.map(function(h) {
        return { x: h.x + SECTION_PADDING, text: h.text };
      }),
      SECTION_PADDING + contentYOffset,
      lightSection.frame
    );
    for (let li = 0; li < rowLabels.length; li++) {
      const label = rowLabels[li];
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.md
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (let k = 0; k < components.length; k++) {
      const origComp = components[k];
      const instance = origComp.createInstance();
      instance.x = origComp.x + SECTION_PADDING + labelColumnWidth;
      instance.y = origComp.y + SECTION_PADDING + headerRowHeight + contentYOffset;
      darkSection.frame.appendChild(instance);
    }
    await createColumnHeaders(
      columnHeaders.map(function(h) {
        return { x: h.x + SECTION_PADDING, text: h.text };
      }),
      SECTION_PADDING + contentYOffset,
      darkSection.frame
    );
    for (let di = 0; di < rowLabels.length; di++) {
      const darkLabel = rowLabels[di];
      const darkLabelNode = await createRowLabel(
        darkLabel.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + darkLabel.y + 8
      );
      darkSection.frame.appendChild(darkLabelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2 + contentYOffset;
    lightSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    darkSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logComplete(
      "Generated Combobox ComponentSet with " + components.length + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }

  // src/generators/date-range-picker.ts
  var dateRangePickerComponent = component_registry_default.components.DateRangePicker;
  var dateRangePickerProps = dateRangePickerComponent.props;
  var dateRangePickerStyling = component_registry_default.components.DateRangePicker.styling;
  var sizeProp4 = dateRangePickerProps.size;
  var variantProp5 = dateRangePickerProps.variant;
  var SIZE_VALUES = sizeProp4.values;
  var VARIANT_VALUES2 = variantProp5.values;
  var SELECTED_VALUES = [false, true];
  var FALLBACK_SIZE_CONFIG = {
    sm: {
      // FIGMA-SPECIFIC: Calendar layout dimensions for Figma display, not from CSS
      calendarWidth: 168,
      cellHeight: 22,
      cellWidth: 24,
      textSize: FONT_SIZE.xs,
      // 12px from theme-kumo.css
      iconSize: 14,
      // FIGMA-SPECIFIC: Custom icon size for sm variant
      padding: theme_data_default.tailwind.spacing.scale["3"],
      // p-3 = 12px
      gap: theme_data_default.tailwind.spacing.scale["2"]
      // gap-2 = 8px
    },
    base: {
      // FIGMA-SPECIFIC: Calendar layout dimensions for Figma display, not from CSS
      calendarWidth: 196,
      cellHeight: 26,
      cellWidth: 28,
      textSize: FONT_SIZE.base,
      // 14px from theme-kumo.css
      iconSize: FALLBACK_VALUES.iconSize.sm,
      // size-4 = 16px
      padding: theme_data_default.tailwind.spacing.scale["4"],
      // p-4 = 16px
      gap: theme_data_default.tailwind.spacing.scale["2.5"]
      // gap-2.5 = 10px
    },
    lg: {
      // FIGMA-SPECIFIC: Calendar layout dimensions for Figma display, not from CSS
      calendarWidth: 252,
      cellHeight: 32,
      cellWidth: 36,
      textSize: FONT_SIZE.lg,
      // 16px from theme-kumo.css
      iconSize: FALLBACK_VALUES.iconSize.medium,
      // size-4.5 = 18px
      padding: theme_data_default.tailwind.spacing.scale["5"],
      // p-5 = 20px
      gap: theme_data_default.tailwind.spacing.scale["3"]
      // gap-3 = 12px
    }
  };
  function getSizeConfigFromRegistry() {
    if (!(dateRangePickerStyling == null ? void 0 : dateRangePickerStyling.sizeVariants)) return FALLBACK_SIZE_CONFIG;
    const config = {};
    for (let i = 0; i < SIZE_VALUES.length; i++) {
      const size = SIZE_VALUES[i];
      const sizeData = dateRangePickerStyling.sizeVariants[size];
      if (sizeData && sizeData.dimensions) {
        config[size] = sizeData.dimensions;
      } else {
        config[size] = FALLBACK_SIZE_CONFIG[size];
      }
    }
    return config;
  }
  var SIZE_CONFIG = getSizeConfigFromRegistry();
  function getVariantBackground(variant) {
    const classes = variantProp5.classes[variant] || variantProp5.classes.default;
    if (classes.indexOf("bg-kumo-overlay") >= 0) {
      return VAR_NAMES.color.overlay;
    } else if (classes.indexOf("bg-kumo-base") >= 0) {
      return VAR_NAMES.color.base;
    }
    return VAR_NAMES.color.overlay;
  }
  var VARIANT_CONFIG2 = {};
  for (let vi = 0; vi < VARIANT_VALUES2.length; vi++) {
    const v = VARIANT_VALUES2[vi];
    VARIANT_CONFIG2[v] = { bgVariable: getVariantBackground(v) };
  }
  var DAYS_OF_WEEK = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  async function createDayHeaders(size, sizeConfig) {
    const headerRow = figma.createFrame();
    headerRow.name = "Day Headers";
    headerRow.layoutMode = "HORIZONTAL";
    headerRow.primaryAxisSizingMode = "AUTO";
    headerRow.counterAxisSizingMode = "AUTO";
    headerRow.itemSpacing = 4;
    headerRow.fills = [];
    for (let i = 0; i < DAYS_OF_WEEK.length; i++) {
      const dayLabel = await createTextNode(
        DAYS_OF_WEEK[i],
        sizeConfig.textSize,
        400
      );
      dayLabel.name = DAYS_OF_WEEK[i];
      dayLabel.textAlignHorizontal = "CENTER";
      dayLabel.resize(sizeConfig.cellWidth, 22);
      const mutedVar = getVariableByName(VAR_NAMES.text.subtle);
      if (mutedVar) {
        bindTextColorToVariable(dayLabel, mutedVar.id);
      }
      headerRow.appendChild(dayLabel);
    }
    return headerRow;
  }
  async function createDayCell(dayNumber, mode, sizeConfig) {
    const cell = figma.createFrame();
    cell.name = "Day " + dayNumber;
    cell.layoutMode = "HORIZONTAL";
    cell.primaryAxisAlignItems = "CENTER";
    cell.counterAxisAlignItems = "CENTER";
    cell.primaryAxisSizingMode = "FIXED";
    cell.counterAxisSizingMode = "FIXED";
    cell.resize(sizeConfig.cellWidth, sizeConfig.cellHeight);
    cell.fills = [];
    if (mode === "selected") {
      const selectedVar = getVariableByName(VAR_NAMES.color.interact);
      if (selectedVar) {
        bindFillToVariable(cell, selectedVar.id);
      }
    } else if (mode === "start" || mode === "end") {
      const endpointVar = getVariableByName(VAR_NAMES.color.contrast);
      if (endpointVar) {
        bindFillToVariable(cell, endpointVar.id);
      }
      if (mode === "start") {
        cell.topLeftRadius = 5;
        cell.bottomLeftRadius = 5;
      } else {
        cell.topRightRadius = 5;
        cell.bottomRightRadius = 5;
      }
    }
    const dayText = await createTextNode(
      String(dayNumber),
      sizeConfig.textSize,
      400
    );
    dayText.name = "Day Number";
    dayText.textAlignHorizontal = "CENTER";
    if (mode === "start" || mode === "end") {
      const inverseVar = getVariableByName(VAR_NAMES.text.inverse);
      if (inverseVar) {
        bindTextColorToVariable(dayText, inverseVar.id);
      }
    } else if (mode === "outOfRange") {
      const labelVar = getVariableByName(VAR_NAMES.text.strong);
      if (labelVar) {
        bindTextColorToVariable(dayText, labelVar.id);
      }
    } else {
      const surfaceVar = getVariableByName(VAR_NAMES.text.default);
      if (surfaceVar) {
        bindTextColorToVariable(dayText, surfaceVar.id);
      }
    }
    cell.appendChild(dayText);
    return cell;
  }
  var MONTH_CONFIG = {
    December: { startDay: 1, daysInMonth: 31, prevMonthDays: 30 },
    // Mon, Nov has 30
    January: { startDay: 4, daysInMonth: 31, prevMonthDays: 31 }
    // Thu, Dec has 31
  };
  async function createCalendarGrid(monthName, selected, sizeConfig) {
    const grid = figma.createFrame();
    grid.name = "Calendar Grid";
    grid.layoutMode = "VERTICAL";
    grid.primaryAxisSizingMode = "AUTO";
    grid.counterAxisSizingMode = "AUTO";
    grid.itemSpacing = 2;
    grid.fills = [];
    const config = MONTH_CONFIG[monthName] || MONTH_CONFIG["January"];
    const startDay = config.startDay;
    const daysInMonth = config.daysInMonth;
    const prevMonthDays = config.prevMonthDays;
    for (let row = 0; row < 6; row++) {
      const rowFrame = figma.createFrame();
      rowFrame.name = "Row " + (row + 1);
      rowFrame.layoutMode = "HORIZONTAL";
      rowFrame.primaryAxisSizingMode = "AUTO";
      rowFrame.counterAxisSizingMode = "AUTO";
      rowFrame.itemSpacing = 0;
      rowFrame.fills = [];
      for (let col = 0; col < 7; col++) {
        const cellIndex = row * 7 + col;
        let dayNumber;
        let isOutOfRange = false;
        if (cellIndex < startDay) {
          dayNumber = prevMonthDays - startDay + cellIndex + 1;
          isOutOfRange = true;
        } else if (cellIndex >= startDay + daysInMonth) {
          dayNumber = cellIndex - startDay - daysInMonth + 1;
          isOutOfRange = true;
        } else {
          dayNumber = cellIndex - startDay + 1;
        }
        let cellMode = isOutOfRange ? "outOfRange" : "normal";
        if (selected && !isOutOfRange) {
          if (dayNumber === 15) {
            cellMode = "start";
          } else if (dayNumber === 22) {
            cellMode = "end";
          } else if (dayNumber > 15 && dayNumber < 22) {
            cellMode = "selected";
          }
        }
        const cell = await createDayCell(dayNumber, cellMode, sizeConfig);
        rowFrame.appendChild(cell);
      }
      grid.appendChild(rowFrame);
    }
    return grid;
  }
  async function createMonthHeader(monthName, year, showLeftNav, showRightNav, sizeConfig) {
    const header = figma.createFrame();
    header.name = "Month Header";
    header.layoutMode = "HORIZONTAL";
    header.primaryAxisAlignItems = "SPACE_BETWEEN";
    header.counterAxisAlignItems = "CENTER";
    header.primaryAxisSizingMode = "FIXED";
    header.counterAxisSizingMode = "AUTO";
    header.resize(sizeConfig.calendarWidth, 32);
    header.fills = [];
    if (showLeftNav) {
      const leftButton = figma.createFrame();
      leftButton.name = "Prev Month";
      leftButton.layoutMode = "HORIZONTAL";
      leftButton.primaryAxisAlignItems = "CENTER";
      leftButton.counterAxisAlignItems = "CENTER";
      leftButton.primaryAxisSizingMode = "AUTO";
      leftButton.counterAxisSizingMode = "AUTO";
      leftButton.paddingLeft = 6;
      leftButton.paddingRight = 6;
      leftButton.paddingTop = 6;
      leftButton.paddingBottom = 6;
      leftButton.cornerRadius = BORDER_RADIUS.md;
      const selectedOpacityVar = getVariableByName(VAR_NAMES.color.interact);
      if (selectedOpacityVar) {
        bindFillToVariable(leftButton, selectedOpacityVar.id);
      }
      const leftIcon = getButtonIcon("ph-caret-left", "sm");
      bindIconColor(leftIcon, "text-kumo-default");
      leftButton.appendChild(leftIcon);
      header.appendChild(leftButton);
    } else {
      const spacer = figma.createFrame();
      spacer.resize(1, 1);
      spacer.fills = [];
      header.appendChild(spacer);
    }
    const titleText = await createTextNode(
      monthName + " " + year,
      sizeConfig.textSize,
      600
    );
    titleText.name = "Month Year";
    titleText.textAlignHorizontal = "CENTER";
    const surfaceVar = getVariableByName(VAR_NAMES.text.default);
    if (surfaceVar) {
      bindTextColorToVariable(titleText, surfaceVar.id);
    }
    header.appendChild(titleText);
    if (showRightNav) {
      const rightButton = figma.createFrame();
      rightButton.name = "Next Month";
      rightButton.layoutMode = "HORIZONTAL";
      rightButton.primaryAxisAlignItems = "CENTER";
      rightButton.counterAxisAlignItems = "CENTER";
      rightButton.primaryAxisSizingMode = "AUTO";
      rightButton.counterAxisSizingMode = "AUTO";
      rightButton.paddingLeft = 6;
      rightButton.paddingRight = 6;
      rightButton.paddingTop = 6;
      rightButton.paddingBottom = 6;
      rightButton.cornerRadius = BORDER_RADIUS.md;
      const selectedOpacityVar2 = getVariableByName(VAR_NAMES.color.interact);
      if (selectedOpacityVar2) {
        bindFillToVariable(rightButton, selectedOpacityVar2.id);
      }
      const rightIcon = getButtonIcon("ph-caret-right", "sm");
      bindIconColor(rightIcon, "text-kumo-default");
      rightButton.appendChild(rightIcon);
      header.appendChild(rightButton);
    } else {
      const spacer2 = figma.createFrame();
      spacer2.resize(1, 1);
      spacer2.fills = [];
      header.appendChild(spacer2);
    }
    return header;
  }
  async function createCalendar(monthName, year, showLeftNav, showRightNav, selected, sizeConfig) {
    const calendar = figma.createFrame();
    calendar.name = monthName + " Calendar";
    calendar.layoutMode = "VERTICAL";
    calendar.primaryAxisSizingMode = "AUTO";
    calendar.counterAxisSizingMode = "AUTO";
    calendar.itemSpacing = 12;
    calendar.fills = [];
    const monthHeader = await createMonthHeader(
      monthName,
      year,
      showLeftNav,
      showRightNav,
      sizeConfig
    );
    calendar.appendChild(monthHeader);
    const dayHeaders = await createDayHeaders("base", sizeConfig);
    calendar.appendChild(dayHeaders);
    const grid = await createCalendarGrid(monthName, selected, sizeConfig);
    calendar.appendChild(grid);
    return calendar;
  }
  async function createFooter2(sizeConfig) {
    const footer = figma.createFrame();
    footer.name = "Footer";
    footer.layoutMode = "HORIZONTAL";
    footer.primaryAxisAlignItems = "SPACE_BETWEEN";
    footer.counterAxisAlignItems = "CENTER";
    footer.primaryAxisSizingMode = "FIXED";
    footer.counterAxisSizingMode = "AUTO";
    footer.resize(sizeConfig.calendarWidth * 2 + 16, 32);
    footer.itemSpacing = 8;
    footer.fills = [];
    const timezoneSection = figma.createFrame();
    timezoneSection.name = "Timezone";
    timezoneSection.layoutMode = "HORIZONTAL";
    timezoneSection.primaryAxisAlignItems = "MIN";
    timezoneSection.counterAxisAlignItems = "CENTER";
    timezoneSection.primaryAxisSizingMode = "AUTO";
    timezoneSection.counterAxisSizingMode = "AUTO";
    timezoneSection.itemSpacing = 8;
    timezoneSection.fills = [];
    const globeIcon = getButtonIcon("ph-globe-hemisphere-west", "sm");
    bindIconColor(globeIcon, "text-kumo-subtle");
    timezoneSection.appendChild(globeIcon);
    const timezoneText = await createTextNode(
      "Timezone: New York, NY, USA (GMT-4)",
      sizeConfig.textSize,
      400
    );
    timezoneText.name = "Timezone Text";
    const labelVar = getVariableByName(VAR_NAMES.text.strong);
    if (labelVar) {
      bindTextColorToVariable(timezoneText, labelVar.id);
    }
    timezoneSection.appendChild(timezoneText);
    footer.appendChild(timezoneSection);
    const resetButton = await createTextNode(
      "Reset Dates",
      sizeConfig.textSize,
      600
    );
    resetButton.name = "Reset Button";
    resetButton.textDecoration = "UNDERLINE";
    const resetSurfaceVar = getVariableByName(VAR_NAMES.text.default);
    if (resetSurfaceVar) {
      bindTextColorToVariable(resetButton, resetSurfaceVar.id);
    }
    footer.appendChild(resetButton);
    return footer;
  }
  async function createDateRangePickerComponent(size, variant, selected) {
    const sizeConfig = SIZE_CONFIG[size] || SIZE_CONFIG["base"];
    const variantConfig = VARIANT_CONFIG2[variant] || VARIANT_CONFIG2["default"];
    const component = figma.createComponent();
    component.name = "size=" + size + ", variant=" + variant + ", selected=" + selected;
    component.description = "DateRangePicker " + size + " " + variant + " " + (selected ? "with selected range" : "no selection");
    component.layoutMode = "VERTICAL";
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "AUTO";
    component.itemSpacing = sizeConfig.gap;
    component.paddingLeft = sizeConfig.padding;
    component.paddingRight = sizeConfig.padding;
    component.paddingTop = sizeConfig.padding;
    component.paddingBottom = sizeConfig.padding;
    component.cornerRadius = BORDER_RADIUS.lg;
    const bgVar = getVariableByName(variantConfig.bgVariable);
    if (bgVar) {
      bindFillToVariable(component, bgVar.id);
    }
    const calendarsContainer = figma.createFrame();
    calendarsContainer.name = "Calendars";
    calendarsContainer.layoutMode = "HORIZONTAL";
    calendarsContainer.primaryAxisSizingMode = "AUTO";
    calendarsContainer.counterAxisSizingMode = "AUTO";
    calendarsContainer.itemSpacing = 16;
    calendarsContainer.fills = [];
    const leftCalendar = await createCalendar(
      "December",
      "2025",
      true,
      false,
      selected,
      sizeConfig
    );
    calendarsContainer.appendChild(leftCalendar);
    const rightCalendar = await createCalendar(
      "January",
      "2026",
      false,
      true,
      false,
      sizeConfig
    );
    calendarsContainer.appendChild(rightCalendar);
    component.appendChild(calendarsContainer);
    const footer = await createFooter2(sizeConfig);
    component.appendChild(footer);
    return component;
  }
  async function generateDateRangePickerComponents(page, startY) {
    if (startY === void 0) startY = 100;
    figma.currentPage = page;
    const sizesToGenerate = ["base"];
    const components = [];
    const rowLabels = [];
    let columnHeaders = [];
    const componentGapX = 24;
    const componentGapY = 40;
    const headerRowHeight = 24;
    const labelColumnWidth = 150;
    const rowComponents = /* @__PURE__ */ new Map();
    for (let si = 0; si < sizesToGenerate.length; si++) {
      const size = sizesToGenerate[si];
      rowComponents.set(si, []);
      for (let vi = 0; vi < VARIANT_VALUES2.length; vi++) {
        const variant = VARIANT_VALUES2[vi];
        for (let seli = 0; seli < SELECTED_VALUES.length; seli++) {
          const selected = SELECTED_VALUES[seli];
          const component = await createDateRangePickerComponent(
            size,
            variant,
            selected
          );
          const row = rowComponents.get(si);
          if (row) {
            row.push(component);
          }
          components.push(component);
        }
      }
    }
    const columnWidths = [];
    const rowHeights = [];
    const numColumns = VARIANT_VALUES2.length * SELECTED_VALUES.length;
    for (let colIdx = 0; colIdx < numColumns; colIdx++) {
      let maxColWidth = 0;
      for (let rowIdx = 0; rowIdx < sizesToGenerate.length; rowIdx++) {
        const row = rowComponents.get(rowIdx);
        if (row) {
          const comp = row[colIdx];
          if (comp && comp.width > maxColWidth) {
            maxColWidth = comp.width;
          }
        }
      }
      columnWidths.push(maxColWidth);
    }
    for (let rowIdx = 0; rowIdx < sizesToGenerate.length; rowIdx++) {
      const row = rowComponents.get(rowIdx);
      if (row) {
        let maxRowHeight = 0;
        for (let colIdx = 0; colIdx < row.length; colIdx++) {
          const comp = row[colIdx];
          if (comp && comp.height > maxRowHeight) {
            maxRowHeight = comp.height;
          }
        }
        rowHeights.push(maxRowHeight);
      }
    }
    let yOffset = headerRowHeight;
    for (let rowIdx = 0; rowIdx < sizesToGenerate.length; rowIdx++) {
      const row = rowComponents.get(rowIdx);
      if (row) {
        let xOffset = labelColumnWidth;
        const sizeValue = sizesToGenerate[rowIdx];
        rowLabels.push({
          y: yOffset,
          text: "size=" + sizeValue
        });
        for (let colIdx = 0; colIdx < row.length; colIdx++) {
          const comp = row[colIdx];
          comp.x = xOffset;
          comp.y = yOffset;
          if (rowIdx === 0) {
            const variantIdx = Math.floor(colIdx / SELECTED_VALUES.length);
            const selectedIdx = colIdx % SELECTED_VALUES.length;
            const variantVal = VARIANT_VALUES2[variantIdx];
            const selectedVal = SELECTED_VALUES[selectedIdx];
            columnHeaders.push({
              x: xOffset,
              text: "variant=" + variantVal + ", selected=" + selectedVal
            });
          }
          xOffset = xOffset + columnWidths[colIdx] + componentGapX;
        }
        yOffset = yOffset + rowHeights[rowIdx] + componentGapY;
      }
    }
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "DateRangePicker";
    componentSet.description = "DateRangePicker component with variant and selected properties. Showing base size only. Additional sizes (sm, lg) available in code.";
    componentSet.layoutMode = "NONE";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height + headerRowHeight;
    const contentYOffsetLocal = SECTION_TITLE.height;
    const lightSection = createModeSection(page, "DateRangePicker", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffsetLocal
    );
    const darkSection = createModeSection(page, "DateRangePicker", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffsetLocal
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + headerRowHeight + contentYOffsetLocal;
    await createColumnHeaders(
      columnHeaders.map(function(h) {
        return { x: h.x + SECTION_PADDING, text: h.text };
      }),
      SECTION_PADDING + contentYOffsetLocal,
      lightSection.frame
    );
    for (let li = 0; li < rowLabels.length; li++) {
      const label = rowLabels[li];
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffsetLocal + label.y + GRID_LAYOUT.labelVerticalOffset.md
      );
      lightSection.frame.appendChild(labelNode);
    }
    const noteText = await createTextNode(
      "Note: sm and lg sizes also available in code",
      12,
      400
    );
    noteText.name = "Size Note";
    const noteMutedVar = getVariableByName(VAR_NAMES.text.subtle);
    if (noteMutedVar) {
      bindTextColorToVariable(noteText, noteMutedVar.id);
    }
    noteText.x = SECTION_PADDING;
    noteText.y = SECTION_PADDING + contentYOffsetLocal + yOffset + 16;
    lightSection.frame.appendChild(noteText);
    for (let k = 0; k < components.length; k++) {
      const origComp = components[k];
      const instance = origComp.createInstance();
      instance.x = origComp.x + SECTION_PADDING + labelColumnWidth;
      instance.y = origComp.y + SECTION_PADDING + headerRowHeight + contentYOffsetLocal;
      darkSection.frame.appendChild(instance);
    }
    await createColumnHeaders(
      columnHeaders.map(function(h) {
        return { x: h.x + SECTION_PADDING, text: h.text };
      }),
      SECTION_PADDING + contentYOffsetLocal,
      darkSection.frame
    );
    for (let di = 0; di < rowLabels.length; di++) {
      const darkLabel = rowLabels[di];
      const darkLabelNode = await createRowLabel(
        darkLabel.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffsetLocal + darkLabel.y + 8
      );
      darkSection.frame.appendChild(darkLabelNode);
    }
    const darkNoteText = await createTextNode(
      "Note: sm and lg sizes also available in code",
      12,
      400
    );
    darkNoteText.name = "Size Note";
    const darkNoteMutedVar = getVariableByName(VAR_NAMES.text.subtle);
    if (darkNoteMutedVar) {
      bindTextColorToVariable(darkNoteText, darkNoteMutedVar.id);
    }
    darkNoteText.x = SECTION_PADDING;
    darkNoteText.y = SECTION_PADDING + contentYOffsetLocal + yOffset + 16;
    darkSection.frame.appendChild(darkNoteText);
    const contentYOffset = SECTION_TITLE.height;
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2 + 40 + contentYOffset;
    lightSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    darkSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logComplete(
      "\u2705 Generated DateRangePicker ComponentSet with " + components.length + " variants (base size only, light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }

  // src/generators/dialog.ts
  var dialogProps = component_registry_default.components.Dialog.props;
  var sizeProp5 = dialogProps.size;
  var SIZE_VALUES2 = sizeProp5.values;
  function parseDialogWidth(size, fallbackWidth) {
    const classes = sizeProp5.classes[size];
    if (!classes) return fallbackWidth;
    const parsed = parseTailwindClasses(classes);
    return parsed.minWidth !== void 0 ? parsed.minWidth : fallbackWidth;
  }
  var SIZE_CONFIG2 = {
    sm: {
      width: parseDialogWidth("sm", 288),
      // min-w-72 = 288px (fallback)
      titleSize: FONT_SIZE.lg,
      // 20px
      titleWeight: FALLBACK_VALUES.fontWeight.semiBold,
      // 600
      descSize: FONT_SIZE.base,
      // 16px
      padding: FALLBACK_VALUES.padding.standard,
      // 16px
      gap: SPACING.base,
      // 8px
      buttonSize: "sm"
    },
    base: {
      width: parseDialogWidth("base", 384),
      // min-w-96 = 384px (fallback)
      titleSize: FONT_SIZE.lg,
      // 20px
      titleWeight: FALLBACK_VALUES.fontWeight.semiBold,
      // 600
      descSize: FONT_SIZE.base,
      // 16px
      padding: FALLBACK_VALUES.padding.large,
      // 24px
      gap: FALLBACK_VALUES.gap.large,
      // 16px
      buttonSize: "base"
    },
    lg: {
      width: parseDialogWidth("lg", 512),
      // min-w-[32rem] = 512px (fallback)
      titleSize: FONT_SIZE.lg,
      // 20px
      titleWeight: FALLBACK_VALUES.fontWeight.semiBold,
      // 600
      descSize: FONT_SIZE.base,
      // 16px
      padding: FALLBACK_VALUES.padding.large,
      // 24px
      gap: FALLBACK_VALUES.gap.large,
      // 16px
      buttonSize: "base"
    },
    xl: {
      width: parseDialogWidth("xl", 768),
      // min-w-[48rem] = 768px (fallback)
      titleSize: FONT_SIZE.lg,
      // 20px
      titleWeight: FALLBACK_VALUES.fontWeight.semiBold,
      // 600
      descSize: FONT_SIZE.base,
      // 16px
      padding: FALLBACK_VALUES.padding.large,
      // 24px
      gap: FALLBACK_VALUES.gap.large,
      // 16px
      buttonSize: "base"
    }
  };
  async function createButton(label, isPrimary, size) {
    const button = figma.createFrame();
    button.name = isPrimary ? "Primary Button" : "Secondary Button";
    button.layoutMode = "HORIZONTAL";
    button.primaryAxisAlignItems = "CENTER";
    button.counterAxisAlignItems = "CENTER";
    button.primaryAxisSizingMode = "AUTO";
    button.counterAxisSizingMode = "AUTO";
    if (size === "sm") {
      button.paddingLeft = FALLBACK_VALUES.padding.horizontal;
      button.paddingRight = FALLBACK_VALUES.padding.horizontal;
      button.paddingTop = SPACING.base;
      button.paddingBottom = SPACING.base;
      button.minWidth = 70;
    } else {
      button.paddingLeft = FALLBACK_VALUES.padding.large;
      button.paddingRight = FALLBACK_VALUES.padding.large;
      button.paddingTop = SPACING.base;
      button.paddingBottom = SPACING.base;
      button.minWidth = 100;
    }
    button.itemSpacing = size === "sm" ? SPACING.xs : SPACING.base;
    button.cornerRadius = BORDER_RADIUS.md;
    if (isPrimary) {
      const primaryBgVar = getVariableByName(VAR_NAMES.color.brand);
      if (primaryBgVar) {
        bindFillToVariable(button, primaryBgVar.id);
      }
    } else {
      button.fills = [];
      const borderVar = getVariableByName(VAR_NAMES.color.line);
      if (borderVar) {
        bindStrokeToVariable(button, borderVar.id, 1);
      }
    }
    const fontSize = size === "sm" ? theme_data_default.tailwind.fontSize.sm : FONT_SIZE.base;
    const buttonLabel = await createTextNode(
      label,
      fontSize,
      FALLBACK_VALUES.fontWeight.semiBold
    );
    buttonLabel.name = "Label";
    buttonLabel.textAutoResize = "WIDTH_AND_HEIGHT";
    if (isPrimary) {
      buttonLabel.fills = [{ type: "SOLID", color: { r: 1, g: 1, b: 1 } }];
    } else {
      const textVar = getVariableByName(VAR_NAMES.text.default);
      if (textVar) {
        bindTextColorToVariable(buttonLabel, textVar.id);
      }
    }
    button.appendChild(buttonLabel);
    return button;
  }
  async function createDialogComponent(size) {
    const config = SIZE_CONFIG2[size] || SIZE_CONFIG2["base"];
    const component = figma.createComponent();
    component.name = "size=" + size;
    component.description = sizeProp5.descriptions[size] || "Dialog " + size + " variant";
    component.layoutMode = "VERTICAL";
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "FIXED";
    component.resize(config.width, 100);
    component.itemSpacing = config.gap;
    component.paddingLeft = config.padding;
    component.paddingRight = config.padding;
    component.paddingTop = config.padding;
    component.paddingBottom = config.padding;
    component.cornerRadius = BORDER_RADIUS.lg;
    const bgVar = getVariableByName(VAR_NAMES.color.base);
    if (bgVar) {
      bindFillToVariable(component, bgVar.id);
    }
    component.effects = [
      {
        type: "DROP_SHADOW",
        color: { r: 0, g: 0, b: 0, a: SHADOWS.dialog.opacity },
        offset: { x: SHADOWS.dialog.offsetX, y: SHADOWS.dialog.offsetY },
        radius: SHADOWS.dialog.blur,
        spread: SHADOWS.dialog.spread,
        visible: true,
        blendMode: "NORMAL"
      }
    ];
    const header = figma.createFrame();
    header.name = "Header";
    header.layoutMode = "HORIZONTAL";
    header.primaryAxisAlignItems = "SPACE_BETWEEN";
    header.counterAxisAlignItems = "CENTER";
    header.primaryAxisSizingMode = "FIXED";
    header.counterAxisSizingMode = "AUTO";
    header.resize(config.width - config.padding * 2, GRID_LAYOUT.headerRowHeight);
    header.layoutAlign = "STRETCH";
    header.layoutGrow = 0;
    header.fills = [];
    header.itemSpacing = SPACING.base;
    const title = await createTextNode(
      "Dialog Title",
      config.titleSize,
      config.titleWeight
    );
    title.name = "Title";
    title.textAutoResize = "WIDTH_AND_HEIGHT";
    title.layoutGrow = 1;
    const titleVar = getVariableByName(VAR_NAMES.text.default);
    if (titleVar) {
      bindTextColorToVariable(title, titleVar.id);
    }
    header.appendChild(title);
    const closeIconName = "ph-x";
    const closeIcon = getButtonIcon(closeIconName, "base");
    closeIcon.name = "Close";
    bindIconColor(closeIcon, "text-kumo-subtle");
    header.appendChild(closeIcon);
    component.appendChild(header);
    const description = await createTextNode(
      "This is a dialog description with some content explaining the purpose of this dialog.",
      config.descSize,
      FALLBACK_VALUES.fontWeight.normal
      // 400
    );
    description.name = "Description";
    description.textAutoResize = "HEIGHT";
    description.layoutAlign = "STRETCH";
    description.resize(config.width - config.padding * 2, description.height);
    const descVar = getVariableByName(VAR_NAMES.text.subtle);
    if (descVar) {
      bindTextColorToVariable(description, descVar.id);
    }
    component.appendChild(description);
    const actions = figma.createFrame();
    actions.name = "Actions";
    actions.layoutMode = "HORIZONTAL";
    actions.primaryAxisAlignItems = "MAX";
    actions.counterAxisAlignItems = "CENTER";
    actions.primaryAxisSizingMode = "AUTO";
    actions.counterAxisSizingMode = "AUTO";
    actions.layoutAlign = "STRETCH";
    actions.layoutGrow = 0;
    actions.fills = [];
    actions.itemSpacing = SPACING.lg;
    const cancelButton = await createButton("Cancel", false, config.buttonSize);
    actions.appendChild(cancelButton);
    const primaryButton = await createButton("Confirm", true, config.buttonSize);
    actions.appendChild(primaryButton);
    component.appendChild(actions);
    return component;
  }
  async function generateDialogComponents(page, startY) {
    if (startY === void 0) startY = 100;
    figma.currentPage = page;
    const components = [];
    const rowLabels = [];
    const componentGapY = GRID_LAYOUT.rowGap.medium;
    const labelColumnWidth = GRID_LAYOUT.labelColumnWidth.compact;
    let yOffset = 0;
    let maxWidth = 0;
    for (let i = 0; i < SIZE_VALUES2.length; i++) {
      const size = SIZE_VALUES2[i];
      const component = await createDialogComponent(size);
      component.x = labelColumnWidth;
      component.y = yOffset;
      rowLabels.push({
        y: yOffset,
        text: "size=" + size
      });
      if (component.width > maxWidth) {
        maxWidth = component.width;
      }
      yOffset += component.height + componentGapY;
      components.push(component);
    }
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "Dialog";
    componentSet.description = "Dialog component with size variants. Use for modal dialogs, confirmations, and forms.";
    componentSet.layoutMode = "NONE";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height;
    const contentYOffset = SECTION_TITLE.height;
    const lightSection = createModeSection(page, "Dialog", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    const darkSection = createModeSection(page, "Dialog", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + contentYOffset;
    for (let li = 0; li < rowLabels.length; li++) {
      const label = rowLabels[li];
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.lg
        // Center label for dialog
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (let k = 0; k < components.length; k++) {
      const origComp = components[k];
      const instance = origComp.createInstance();
      instance.x = origComp.x + SECTION_PADDING + labelColumnWidth;
      instance.y = origComp.y + SECTION_PADDING + contentYOffset;
      darkSection.frame.appendChild(instance);
    }
    for (let di = 0; di < rowLabels.length; di++) {
      const darkLabel = rowLabels[di];
      const darkLabelNode = await createRowLabel(
        darkLabel.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + darkLabel.y + GRID_LAYOUT.labelVerticalOffset.lg
        // Center label for dialog
      );
      darkSection.frame.appendChild(darkLabelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2 + contentYOffset;
    lightSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    darkSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logComplete(
      "Generated Dialog ComponentSet with " + components.length + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }

  // src/generators/dropdown.ts
  var dropdownComponent = component_registry_default.components.DropdownMenu;
  var OPEN_VALUES3 = [false, true];
  var VARIANT_VALUES3 = [
    "default",
    "withIcons",
    "withDanger",
    "withGroups",
    "withCheckbox",
    "withShortcuts"
  ];
  var DROPDOWN_WIDTH = 200;
  async function createMenuItem(label, options) {
    const opts = options || {};
    const itemFrame = figma.createFrame();
    itemFrame.name = "Item: " + label;
    itemFrame.layoutMode = "HORIZONTAL";
    itemFrame.primaryAxisAlignItems = opts.shortcut ? "SPACE_BETWEEN" : "MIN";
    itemFrame.counterAxisAlignItems = "CENTER";
    itemFrame.primaryAxisSizingMode = "FIXED";
    itemFrame.counterAxisSizingMode = "AUTO";
    itemFrame.layoutAlign = "STRETCH";
    itemFrame.resize(
      DROPDOWN_WIDTH - theme_data_default.tailwind.spacing.scale["3"],
      theme_data_default.tailwind.spacing.scale["8"]
    );
    itemFrame.itemSpacing = SPACING.base;
    itemFrame.paddingLeft = SPACING.base;
    itemFrame.paddingRight = SPACING.base;
    itemFrame.paddingTop = theme_data_default.tailwind.spacing.scale["1.5"];
    itemFrame.paddingBottom = theme_data_default.tailwind.spacing.scale["1.5"];
    itemFrame.cornerRadius = BORDER_RADIUS.md;
    itemFrame.fills = [];
    if (opts.highlighted) {
      const highlightVar = getVariableByName(VAR_NAMES.color.tint);
      if (highlightVar) {
        bindFillToVariable(itemFrame, highlightVar.id);
      }
    }
    if (opts.disabled) {
      itemFrame.opacity = OPACITY.disabled;
    }
    const leftContainer = figma.createFrame();
    leftContainer.name = "Left";
    leftContainer.layoutMode = "HORIZONTAL";
    leftContainer.primaryAxisSizingMode = "AUTO";
    leftContainer.counterAxisSizingMode = "AUTO";
    leftContainer.counterAxisAlignItems = "CENTER";
    leftContainer.itemSpacing = SPACING.base;
    leftContainer.fills = [];
    if (opts.icon) {
      const icon = getButtonIcon(opts.icon, "sm");
      icon.name = "Icon";
      const iconColorToken = opts.variant === "danger" ? "text-kumo-danger" : "text-kumo-default";
      bindIconColor(icon, iconColorToken);
      leftContainer.appendChild(icon);
    }
    const labelText = await createTextNode(
      label,
      FONT_SIZE.base,
      FALLBACK_VALUES.fontWeight.normal
    );
    labelText.name = "Label";
    labelText.textAutoResize = "WIDTH_AND_HEIGHT";
    const textColorToken = opts.variant === "danger" ? VAR_NAMES.text.danger : VAR_NAMES.text.default;
    const textVar = getVariableByName(textColorToken);
    if (textVar) {
      bindTextColorToVariable(labelText, textVar.id);
    }
    leftContainer.appendChild(labelText);
    itemFrame.appendChild(leftContainer);
    if (opts.shortcut) {
      const shortcutText = await createTextNode(
        opts.shortcut,
        FONT_SIZE.xs,
        FALLBACK_VALUES.fontWeight.normal
      );
      shortcutText.name = "Shortcut";
      shortcutText.textAutoResize = "WIDTH_AND_HEIGHT";
      shortcutText.opacity = OPACITY.shortcut;
      const shortcutVar = getVariableByName(VAR_NAMES.text.subtle);
      if (shortcutVar) {
        bindTextColorToVariable(shortcutText, shortcutVar.id);
      }
      itemFrame.appendChild(shortcutText);
    }
    return itemFrame;
  }
  async function createCheckboxItem(label, checked) {
    const itemFrame = figma.createFrame();
    itemFrame.name = "CheckboxItem: " + label;
    itemFrame.layoutMode = "HORIZONTAL";
    itemFrame.primaryAxisAlignItems = "MIN";
    itemFrame.counterAxisAlignItems = "CENTER";
    itemFrame.primaryAxisSizingMode = "FIXED";
    itemFrame.counterAxisSizingMode = "AUTO";
    itemFrame.layoutAlign = "STRETCH";
    itemFrame.resize(
      DROPDOWN_WIDTH - theme_data_default.tailwind.spacing.scale["3"],
      theme_data_default.tailwind.spacing.scale["8"]
    );
    itemFrame.itemSpacing = SPACING.base;
    itemFrame.paddingLeft = SPACING.base;
    itemFrame.paddingRight = SPACING.base;
    itemFrame.paddingTop = theme_data_default.tailwind.spacing.scale["1.5"];
    itemFrame.paddingBottom = theme_data_default.tailwind.spacing.scale["1.5"];
    itemFrame.cornerRadius = BORDER_RADIUS.md;
    itemFrame.fills = [];
    const checkboxState = checked ? "checked" : "unchecked";
    const checkboxInstance = createComponentInstance("Checkbox", {
      state: checkboxState,
      variant: "default",
      disabled: "false"
    });
    if (checkboxInstance) {
      checkboxInstance.name = "Checkbox";
      itemFrame.appendChild(checkboxInstance);
    } else {
      const checkboxFrame = figma.createFrame();
      checkboxFrame.name = "Checkbox";
      checkboxFrame.resize(
        theme_data_default.tailwind.spacing.scale["4"],
        theme_data_default.tailwind.spacing.scale["4"]
      );
      checkboxFrame.cornerRadius = BORDER_RADIUS.sm;
      if (checked) {
        const primaryVar = getVariableByName(VAR_NAMES.color.brand);
        if (primaryVar) {
          bindFillToVariable(checkboxFrame, primaryVar.id);
        }
        const checkIcon = getButtonIcon("ph-check", "xs");
        checkIcon.name = "Check";
        bindIconColor(checkIcon, "text-white");
        checkboxFrame.layoutMode = "HORIZONTAL";
        checkboxFrame.primaryAxisAlignItems = "CENTER";
        checkboxFrame.counterAxisAlignItems = "CENTER";
        checkboxFrame.appendChild(checkIcon);
      } else {
        const borderVar = getVariableByName(VAR_NAMES.color.line);
        if (borderVar) {
          bindStrokeToVariable(checkboxFrame, borderVar.id, 1);
        }
        checkboxFrame.fills = [];
      }
      itemFrame.appendChild(checkboxFrame);
    }
    const labelText = await createTextNode(
      label,
      FONT_SIZE.base,
      FALLBACK_VALUES.fontWeight.normal
    );
    labelText.name = "Label";
    labelText.textAutoResize = "WIDTH_AND_HEIGHT";
    const textVar = getVariableByName(VAR_NAMES.text.default);
    if (textVar) {
      bindTextColorToVariable(labelText, textVar.id);
    }
    itemFrame.appendChild(labelText);
    return itemFrame;
  }
  function createSeparator() {
    const separator = figma.createFrame();
    separator.name = "Separator";
    separator.layoutMode = "HORIZONTAL";
    separator.primaryAxisSizingMode = "FIXED";
    separator.counterAxisSizingMode = "FIXED";
    separator.layoutAlign = "STRETCH";
    separator.resize(DROPDOWN_WIDTH - theme_data_default.tailwind.spacing.scale["3"], 9);
    separator.fills = [];
    const line = figma.createFrame();
    line.name = "Line";
    line.layoutMode = "HORIZONTAL";
    line.primaryAxisSizingMode = "FIXED";
    line.counterAxisSizingMode = "FIXED";
    line.layoutAlign = "STRETCH";
    line.resize(DROPDOWN_WIDTH - theme_data_default.tailwind.spacing.scale["3"], 1);
    const mutedVar = getVariableByName(VAR_NAMES.color.tint);
    if (mutedVar) {
      bindFillToVariable(line, mutedVar.id);
    }
    separator.appendChild(line);
    separator.paddingTop = SPACING.xs;
    separator.paddingBottom = SPACING.xs;
    return separator;
  }
  async function createGroupLabel2(label) {
    const labelFrame = figma.createFrame();
    labelFrame.name = "GroupLabel: " + label;
    labelFrame.layoutMode = "HORIZONTAL";
    labelFrame.primaryAxisSizingMode = "FIXED";
    labelFrame.counterAxisSizingMode = "AUTO";
    labelFrame.layoutAlign = "STRETCH";
    labelFrame.resize(
      DROPDOWN_WIDTH - theme_data_default.tailwind.spacing.scale["3"],
      theme_data_default.tailwind.spacing.scale["6"]
    );
    labelFrame.paddingLeft = SPACING.base;
    labelFrame.paddingRight = SPACING.base;
    labelFrame.paddingTop = theme_data_default.tailwind.spacing.scale["1.5"];
    labelFrame.paddingBottom = theme_data_default.tailwind.spacing.scale["0.5"];
    labelFrame.fills = [];
    const labelText = await createTextNode(
      label,
      FONT_SIZE.base,
      FALLBACK_VALUES.fontWeight.semiBold
    );
    labelText.name = "Label";
    labelText.textAutoResize = "WIDTH_AND_HEIGHT";
    const textVar = getVariableByName(VAR_NAMES.text.default);
    if (textVar) {
      bindTextColorToVariable(labelText, textVar.id);
    }
    labelFrame.appendChild(labelText);
    return labelFrame;
  }
  async function createTriggerButton(label) {
    const button = figma.createFrame();
    button.name = "Trigger";
    button.layoutMode = "HORIZONTAL";
    button.primaryAxisAlignItems = "CENTER";
    button.counterAxisAlignItems = "CENTER";
    button.primaryAxisSizingMode = "AUTO";
    button.counterAxisSizingMode = "AUTO";
    button.itemSpacing = SPACING.base;
    button.paddingLeft = theme_data_default.tailwind.spacing.scale["3"];
    button.paddingRight = theme_data_default.tailwind.spacing.scale["3"];
    button.paddingTop = SPACING.base;
    button.paddingBottom = SPACING.base;
    button.cornerRadius = BORDER_RADIUS.lg;
    const bgVar = getVariableByName(VAR_NAMES.color.control);
    if (bgVar) {
      bindFillToVariable(button, bgVar.id);
    }
    const borderVar = getVariableByName(VAR_NAMES.color.line);
    if (borderVar) {
      bindStrokeToVariable(button, borderVar.id, 1);
    }
    const buttonText = await createTextNode(
      label,
      FONT_SIZE.base,
      FALLBACK_VALUES.fontWeight.medium
    );
    buttonText.name = "Label";
    buttonText.textAutoResize = "WIDTH_AND_HEIGHT";
    const textVar = getVariableByName(VAR_NAMES.text.default);
    if (textVar) {
      bindTextColorToVariable(buttonText, textVar.id);
    }
    button.appendChild(buttonText);
    return button;
  }
  async function createDropdownPanel(variant) {
    const panel = figma.createFrame();
    panel.name = "Dropdown";
    panel.layoutMode = "VERTICAL";
    panel.primaryAxisSizingMode = "AUTO";
    panel.counterAxisSizingMode = "FIXED";
    panel.counterAxisAlignItems = "MIN";
    panel.resize(DROPDOWN_WIDTH, 100);
    panel.itemSpacing = theme_data_default.tailwind.spacing.scale["0.5"];
    panel.paddingLeft = theme_data_default.tailwind.spacing.scale["1.5"];
    panel.paddingRight = theme_data_default.tailwind.spacing.scale["1.5"];
    panel.paddingTop = theme_data_default.tailwind.spacing.scale["1.5"];
    panel.paddingBottom = theme_data_default.tailwind.spacing.scale["1.5"];
    panel.cornerRadius = BORDER_RADIUS.lg;
    const bgVar = getVariableByName(VAR_NAMES.color.control);
    if (bgVar) {
      bindFillToVariable(panel, bgVar.id);
    }
    const borderVar = getVariableByName(VAR_NAMES.color.line);
    if (borderVar) {
      bindStrokeToVariable(panel, borderVar.id, 1);
    }
    if (variant === "default") {
      const item1 = await createMenuItem("Item 1");
      const item2 = await createMenuItem("Item 2", { highlighted: true });
      const item3 = await createMenuItem("Item 3");
      panel.appendChild(item1);
      panel.appendChild(item2);
      panel.appendChild(item3);
    } else if (variant === "withIcons") {
      const editItem = await createMenuItem("Edit", { icon: "ph-pencil" });
      const copyItem = await createMenuItem("Copy", {
        icon: "ph-copy",
        highlighted: true
      });
      const shareItem = await createMenuItem("Share", { icon: "ph-share" });
      const downloadItem = await createMenuItem("Download", {
        icon: "ph-download"
      });
      panel.appendChild(editItem);
      panel.appendChild(copyItem);
      panel.appendChild(shareItem);
      panel.appendChild(downloadItem);
    } else if (variant === "withDanger") {
      const editItem2 = await createMenuItem("Edit", { icon: "ph-pencil" });
      const duplicateItem = await createMenuItem("Duplicate", {
        icon: "ph-copy"
      });
      const sep1 = createSeparator();
      const deleteItem = await createMenuItem("Delete", {
        icon: "ph-trash",
        variant: "danger"
      });
      panel.appendChild(editItem2);
      panel.appendChild(duplicateItem);
      panel.appendChild(sep1);
      panel.appendChild(deleteItem);
    } else if (variant === "withGroups") {
      const accountLabel = await createGroupLabel2("Account");
      const profileItem = await createMenuItem("Profile", { icon: "ph-user" });
      const settingsItem = await createMenuItem("Settings", { icon: "ph-gear" });
      const sep2 = createSeparator();
      const signOutItem = await createMenuItem("Sign out", {
        icon: "ph-sign-out",
        variant: "danger"
      });
      panel.appendChild(accountLabel);
      panel.appendChild(profileItem);
      panel.appendChild(settingsItem);
      panel.appendChild(sep2);
      panel.appendChild(signOutItem);
    } else if (variant === "withCheckbox") {
      const displayLabel = await createGroupLabel2("Display");
      const sidebarItem = await createCheckboxItem("Show sidebar", true);
      const lineNumItem = await createCheckboxItem("Show line numbers", false);
      const wrapItem = await createCheckboxItem("Word wrap", true);
      panel.appendChild(displayLabel);
      panel.appendChild(sidebarItem);
      panel.appendChild(lineNumItem);
      panel.appendChild(wrapItem);
    } else if (variant === "withShortcuts") {
      const copyShortcut = await createMenuItem("Copy", {
        icon: "ph-copy",
        shortcut: "\u2318C"
      });
      const editShortcut = await createMenuItem("Edit", {
        icon: "ph-pencil",
        shortcut: "\u2318E",
        highlighted: true
      });
      const sep3 = createSeparator();
      const deleteShortcut = await createMenuItem("Delete", {
        icon: "ph-trash",
        variant: "danger",
        shortcut: "\u2318\u232B"
      });
      panel.appendChild(copyShortcut);
      panel.appendChild(editShortcut);
      panel.appendChild(sep3);
      panel.appendChild(deleteShortcut);
    }
    return panel;
  }
  async function createDropdownComponent(open, variant) {
    const component = figma.createComponent();
    component.name = "open=" + open + ", variant=" + variant;
    component.description = "Dropdown " + variant + " " + (open ? "open" : "closed");
    component.layoutMode = "VERTICAL";
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "AUTO";
    component.counterAxisAlignItems = "MIN";
    component.itemSpacing = SPACING.xs;
    component.fills = [];
    const triggerLabel = variant === "withCheckbox" ? "View Options" : variant === "withGroups" ? "User Menu" : variant === "withShortcuts" ? "Edit" : "Open Menu";
    const trigger = await createTriggerButton(triggerLabel);
    component.appendChild(trigger);
    if (open) {
      const panel = await createDropdownPanel(variant);
      component.appendChild(panel);
    }
    return component;
  }
  async function generateDropdownComponents(page, startY) {
    if (startY === void 0) startY = 100;
    figma.currentPage = page;
    const components = [];
    const rowLabels = [];
    let columnHeaders = [];
    const componentGapX = GRID_LAYOUT.componentGapX.standard;
    const componentGapY = GRID_LAYOUT.componentGapY.standard;
    const headerRowHeight = GRID_LAYOUT.headerRowHeight;
    const labelColumnWidth = GRID_LAYOUT.labelColumnWidth.medium;
    const rowComponents = /* @__PURE__ */ new Map();
    for (let vi = 0; vi < VARIANT_VALUES3.length; vi++) {
      const variant = VARIANT_VALUES3[vi];
      rowComponents.set(vi, []);
      for (let oi = 0; oi < OPEN_VALUES3.length; oi++) {
        const open = OPEN_VALUES3[oi];
        const component = await createDropdownComponent(open, variant);
        rowComponents.get(vi).push(component);
        components.push(component);
      }
    }
    const columnWidths = [];
    const rowHeights = [];
    const numColumns = OPEN_VALUES3.length;
    for (let colIdx = 0; colIdx < numColumns; colIdx++) {
      let maxColWidth = 0;
      for (let rowIdx = 0; rowIdx < VARIANT_VALUES3.length; rowIdx++) {
        const row = rowComponents.get(rowIdx) || [];
        const comp = row[colIdx];
        if (comp && comp.width > maxColWidth) {
          maxColWidth = comp.width;
        }
      }
      columnWidths.push(maxColWidth);
    }
    for (let rowIdx = 0; rowIdx < VARIANT_VALUES3.length; rowIdx++) {
      const row = rowComponents.get(rowIdx) || [];
      let maxRowHeight = 0;
      for (let colIdx = 0; colIdx < row.length; colIdx++) {
        const comp = row[colIdx];
        if (comp && comp.height > maxRowHeight) {
          maxRowHeight = comp.height;
        }
      }
      rowHeights.push(maxRowHeight);
    }
    let yOffset = headerRowHeight;
    for (let rowIdx = 0; rowIdx < VARIANT_VALUES3.length; rowIdx++) {
      const row = rowComponents.get(rowIdx) || [];
      let xOffset = labelColumnWidth;
      const variantValue = VARIANT_VALUES3[rowIdx];
      rowLabels.push({
        y: yOffset,
        text: "variant=" + variantValue
      });
      for (let colIdx = 0; colIdx < row.length; colIdx++) {
        const comp = row[colIdx];
        comp.x = xOffset;
        comp.y = yOffset;
        if (rowIdx === 0) {
          const openVal = OPEN_VALUES3[colIdx];
          columnHeaders.push({
            x: xOffset,
            text: "open=" + openVal
          });
        }
        xOffset += columnWidths[colIdx] + componentGapX;
      }
      yOffset += rowHeights[rowIdx] + componentGapY;
    }
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "Dropdown";
    componentSet.description = "Dropdown menu component with trigger button and menu items. Supports icons, danger variants, groups, checkboxes, and keyboard shortcuts.";
    componentSet.layoutMode = "NONE";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height + headerRowHeight;
    const contentYOffset = SECTION_TITLE.height;
    const lightSection = createModeSection(page, "Dropdown", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    const darkSection = createModeSection(page, "Dropdown", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + headerRowHeight + contentYOffset;
    await createColumnHeaders(
      columnHeaders.map(function(h) {
        return { x: h.x + SECTION_PADDING, text: h.text };
      }),
      SECTION_PADDING + contentYOffset,
      lightSection.frame
    );
    for (let li = 0; li < rowLabels.length; li++) {
      const label = rowLabels[li];
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.md
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (let k = 0; k < components.length; k++) {
      const origComp = components[k];
      const instance = origComp.createInstance();
      instance.x = origComp.x + SECTION_PADDING + labelColumnWidth;
      instance.y = origComp.y + SECTION_PADDING + headerRowHeight + contentYOffset;
      darkSection.frame.appendChild(instance);
    }
    await createColumnHeaders(
      columnHeaders.map(function(h) {
        return { x: h.x + SECTION_PADDING, text: h.text };
      }),
      SECTION_PADDING + contentYOffset,
      darkSection.frame
    );
    for (let di = 0; di < rowLabels.length; di++) {
      const darkLabel = rowLabels[di];
      const darkLabelNode = await createRowLabel(
        darkLabel.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + darkLabel.y + GRID_LAYOUT.labelVerticalOffset.md
      );
      darkSection.frame.appendChild(darkLabelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2 + contentYOffset;
    lightSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    darkSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logComplete(
      "Generated Dropdown ComponentSet with " + components.length + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }

  // src/generators/empty.ts
  var emptyComponent = component_registry_default.components.Empty;
  var emptyProps = emptyComponent.props;
  var sizeProp6 = emptyProps.size;
  var EMPTY_BASE_STYLES = "flex w-full flex-col items-center rounded-xl border border-kumo-fill bg-kumo-control text-kumo-default";
  function getEmptyTextConfig() {
    return {
      title: {
        text: "No data available",
        fontSize: theme_data_default.tailwind.fontSize["2xl"],
        // 24px from Tailwind
        fontWeight: FALLBACK_VALUES.fontWeight.semiBold,
        // 600 from theme-data.json
        colorToken: VAR_NAMES.text.default
      },
      description: {
        text: "There is no data to display at the moment. Try creating a new item to get started.",
        fontSize: FONT_SIZE.base,
        // 14px from theme-kumo.css
        fontWeight: FALLBACK_VALUES.fontWeight.normal,
        // 400 from theme-data.json
        maxWidth: 560,
        // FIGMA-SPECIFIC: max-w-140 layout width for Figma display (140 * 4px = 560px)
        colorToken: VAR_NAMES.text.strong,
        textAlign: "CENTER"
      }
    };
  }
  async function createEmptyComponent(size) {
    var _a6;
    const classes = sizeProp6.classes[size] || "";
    const description = sizeProp6.descriptions[size] || "";
    const baseStyles = parseTailwindClasses(EMPTY_BASE_STYLES);
    const sizeStyles = parseTailwindClasses(classes);
    const component = figma.createComponent();
    component.name = "size=" + size;
    component.description = description;
    component.layoutMode = "VERTICAL";
    component.primaryAxisAlignItems = "CENTER";
    component.counterAxisAlignItems = "CENTER";
    if (sizeStyles.paddingX !== void 0) {
      component.paddingLeft = sizeStyles.paddingX;
      component.paddingRight = sizeStyles.paddingX;
    } else {
      logWarn("Empty: paddingX not found in sizeStyles, using fallback 40");
      component.paddingLeft = 40;
      component.paddingRight = 40;
    }
    if (sizeStyles.paddingY !== void 0) {
      component.paddingTop = sizeStyles.paddingY;
      component.paddingBottom = sizeStyles.paddingY;
    } else {
      logWarn("Empty: paddingY not found in sizeStyles, using fallback 64");
      component.paddingTop = 64;
      component.paddingBottom = 64;
    }
    if (sizeStyles.gap !== void 0) {
      component.itemSpacing = sizeStyles.gap;
    } else {
      logWarn("Empty: gap not found in sizeStyles, using fallback 24");
      component.itemSpacing = 24;
    }
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "FIXED";
    component.resize(600, component.height);
    if (baseStyles.borderRadius !== void 0) {
      component.cornerRadius = baseStyles.borderRadius;
    } else {
      logWarn("Empty: borderRadius not found in baseStyles, using fallback 12");
      component.cornerRadius = 12;
    }
    if (baseStyles.fillVariable) {
      const fillVar = getVariableByName(baseStyles.fillVariable);
      if (fillVar) {
        bindFillToVariable(component, fillVar.id);
      }
    }
    if (baseStyles.hasBorder && baseStyles.strokeVariable) {
      const strokeVar = getVariableByName(baseStyles.strokeVariable);
      if (strokeVar) {
        const strokeWeight = (_a6 = baseStyles.strokeWeight) != null ? _a6 : 1;
        bindStrokeToVariable(component, strokeVar.id, strokeWeight);
      }
    }
    const iconFrame = figma.createFrame();
    iconFrame.name = "Icon";
    iconFrame.resize(48, 48);
    iconFrame.layoutMode = "HORIZONTAL";
    iconFrame.primaryAxisAlignItems = "CENTER";
    iconFrame.counterAxisAlignItems = "CENTER";
    iconFrame.fills = [];
    const iconCircle = figma.createEllipse();
    iconCircle.name = "ph-database";
    iconCircle.resize(48, 48);
    const disabledVar = getVariableByName(VAR_NAMES.text.disabled);
    if (disabledVar) {
      bindFillToVariable(iconCircle, disabledVar.id);
    }
    iconFrame.appendChild(iconCircle);
    component.appendChild(iconFrame);
    const textConfig = getEmptyTextConfig();
    const titleNode = await createTextNode(
      textConfig.title.text,
      textConfig.title.fontSize,
      textConfig.title.fontWeight
    );
    titleNode.name = "Title";
    const surfaceTextVar = getVariableByName(VAR_NAMES.text.default);
    if (surfaceTextVar) {
      bindTextColorToVariable(titleNode, surfaceTextVar.id);
    }
    component.appendChild(titleNode);
    const descriptionFrame = figma.createFrame();
    descriptionFrame.name = "Description Container";
    descriptionFrame.resize(textConfig.description.maxWidth, 50);
    descriptionFrame.layoutMode = "HORIZONTAL";
    descriptionFrame.primaryAxisAlignItems = "CENTER";
    descriptionFrame.counterAxisAlignItems = "CENTER";
    descriptionFrame.primaryAxisSizingMode = "FIXED";
    descriptionFrame.counterAxisSizingMode = "AUTO";
    descriptionFrame.fills = [];
    const descriptionNode = await createTextNode(
      textConfig.description.text,
      textConfig.description.fontSize,
      textConfig.description.fontWeight
    );
    descriptionNode.name = "Description";
    const labelTextVar = getVariableByName(VAR_NAMES.text.label);
    if (labelTextVar) {
      bindTextColorToVariable(descriptionNode, labelTextVar.id);
    }
    descriptionFrame.appendChild(descriptionNode);
    component.appendChild(descriptionFrame);
    return component;
  }
  async function generateEmptyComponents(startY) {
    if (startY === void 0) startY = 100;
    const sizes = sizeProp6.values;
    const components = [];
    const rowLabels = [];
    const rowGap = GRID_LAYOUT.rowGap.medium;
    const labelColumnWidth = GRID_LAYOUT.labelColumnWidth.medium;
    let currentY = 0;
    for (let i = 0; i < sizes.length; i++) {
      const size = sizes[i];
      const component = await createEmptyComponent(size);
      rowLabels.push({ y: currentY, text: "size=" + size });
      component.x = labelColumnWidth;
      component.y = currentY;
      currentY += component.height + rowGap;
      components.push(component);
    }
    const componentSet = figma.combineAsVariants(components, figma.currentPage);
    componentSet.name = "Empty";
    componentSet.description = "Empty component with size variants";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height;
    const contentYOffset = SECTION_TITLE.height;
    const lightSection = createModeSection(figma.currentPage, "Empty", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    const darkSection = createModeSection(figma.currentPage, "Empty", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + contentYOffset;
    for (const label of rowLabels) {
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.xl
        // Offset to align with component center
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (const component of components) {
      const instance = component.createInstance();
      instance.x = component.x + SECTION_PADDING + labelColumnWidth;
      instance.y = component.y + SECTION_PADDING + contentYOffset;
      darkSection.frame.appendChild(instance);
    }
    for (const label of rowLabels) {
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.xl
      );
      darkSection.frame.appendChild(labelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2 + contentYOffset;
    lightSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    darkSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logInfo(
      "\u2705 Generated Empty ComponentSet with " + sizes.length + " sizes (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }

  // src/generators/input.ts
  var inputRegistry = component_registry_default.components.Input;
  var inputProps = inputRegistry.props;
  var inputStyling = inputRegistry.styling;
  var SIZE_VALUES3 = inputProps.size.values;
  var VARIANT_VALUES4 = inputProps.variant.values;
  var STATE_VALUES3 = ["default", "focus", "disabled"];
  var WITH_LABEL_VALUES = [false, true];
  function getSizeConfigFromRegistry2(size) {
    var _a6, _b3;
    let dimensions = (_a6 = inputStyling.dimensions) == null ? void 0 : _a6[size];
    if (!dimensions) {
      dimensions = (_b3 = inputStyling.dimensions) == null ? void 0 : _b3.base;
    }
    const fallbackDimensions = {
      xs: { height: 20, paddingX: 6, fontSize: 12, borderRadius: 2 },
      sm: { height: 26, paddingX: 8, fontSize: 12, borderRadius: 6 },
      base: { height: 36, paddingX: 12, fontSize: 16, borderRadius: 8 },
      lg: { height: 40, paddingX: 16, fontSize: 16, borderRadius: 8 }
    };
    const dims = dimensions || fallbackDimensions[size] || fallbackDimensions.base;
    const widthMap = {
      xs: 160,
      sm: 200,
      base: 280,
      lg: 320
    };
    return {
      height: dims.height,
      paddingX: dims.paddingX,
      fontSize: dims.fontSize,
      borderRadius: dims.borderRadius,
      width: widthMap[size] || widthMap.base
    };
  }
  var SIZE_CONFIG3 = {
    xs: getSizeConfigFromRegistry2("xs"),
    sm: getSizeConfigFromRegistry2("sm"),
    base: getSizeConfigFromRegistry2("base"),
    lg: getSizeConfigFromRegistry2("lg")
  };
  var STATE_STYLES4 = {
    default: {
      ringVariable: VAR_NAMES.color.line,
      textColorVariable: VAR_NAMES.text.subtle
    },
    focus: {
      ringVariable: VAR_NAMES.color.brand,
      textColorVariable: VAR_NAMES.text.subtle
    },
    disabled: {
      ringVariable: VAR_NAMES.color.line,
      opacity: OPACITY.disabled,
      textColorVariable: VAR_NAMES.text.subtle
    }
  };
  var VARIANT_CONFIG3 = {
    default: {
      ringVariable: VAR_NAMES.color.line,
      label: "Email",
      description: "Enter your email address"
    },
    error: {
      ringVariable: VAR_NAMES.color.danger,
      label: "Email",
      errorMessage: "Please enter a valid email address"
    }
  };
  async function createInputComponent(size, variant, state, withLabel) {
    const sizeConfig = SIZE_CONFIG3[size] || SIZE_CONFIG3["base"];
    const variantConfig = VARIANT_CONFIG3[variant] || VARIANT_CONFIG3["default"];
    const stateStyle = STATE_STYLES4[state] || STATE_STYLES4["default"];
    const component = figma.createComponent();
    component.name = "size=" + size + ", variant=" + variant + ", state=" + state + ", withLabel=" + withLabel;
    component.description = "Input " + size + " " + variant + " in " + state + " state" + (withLabel ? " with Field wrapper" : " bare");
    component.layoutMode = "VERTICAL";
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "AUTO";
    component.counterAxisAlignItems = "MIN";
    component.itemSpacing = SPACING.xs;
    component.fills = [];
    if (stateStyle.opacity !== void 0) {
      component.opacity = stateStyle.opacity;
    }
    if (withLabel && variantConfig.label) {
      const labelText = await createTextNode(
        variantConfig.label,
        FONT_SIZE.xs,
        FALLBACK_VALUES.fontWeight.medium
      );
      labelText.name = "Label";
      labelText.textAutoResize = "WIDTH_AND_HEIGHT";
      const labelVar = getVariableByName(VAR_NAMES.text.label);
      if (labelVar) {
        bindTextColorToVariable(labelText, labelVar.id);
      }
      component.appendChild(labelText);
    }
    const inputFrame = figma.createFrame();
    inputFrame.name = "Input";
    inputFrame.layoutMode = "HORIZONTAL";
    inputFrame.primaryAxisAlignItems = "MIN";
    inputFrame.counterAxisAlignItems = "CENTER";
    inputFrame.primaryAxisSizingMode = "FIXED";
    inputFrame.counterAxisSizingMode = "FIXED";
    inputFrame.resize(sizeConfig.width, sizeConfig.height);
    inputFrame.itemSpacing = SPACING.base;
    inputFrame.paddingLeft = sizeConfig.paddingX;
    inputFrame.paddingRight = sizeConfig.paddingX;
    inputFrame.paddingTop = 0;
    inputFrame.paddingBottom = 0;
    inputFrame.cornerRadius = sizeConfig.borderRadius;
    const bgVar = getVariableByName(VAR_NAMES.color.control);
    if (bgVar) {
      bindFillToVariable(inputFrame, bgVar.id);
    }
    let ringVarName = variantConfig.ringVariable;
    if (state === "focus" && variant === "default") {
      ringVarName = VAR_NAMES.color.brand;
    } else if (state === "focus" && variant === "error") {
      ringVarName = VAR_NAMES.color.danger;
    }
    const ringVar = getVariableByName(ringVarName);
    if (ringVar) {
      bindStrokeToVariable(inputFrame, ringVar.id, 1);
    }
    const placeholderValue = variant === "error" ? "invalid@example" : "you@example.com";
    const placeholderText = await createTextNode(
      placeholderValue,
      sizeConfig.fontSize,
      FALLBACK_VALUES.fontWeight.normal
    );
    placeholderText.name = "Placeholder";
    placeholderText.textAutoResize = "WIDTH_AND_HEIGHT";
    const textColorVar = variant === "error" ? getVariableByName(VAR_NAMES.text.default) : getVariableByName(VAR_NAMES.text.subtle);
    if (textColorVar) {
      bindTextColorToVariable(placeholderText, textColorVar.id);
    }
    inputFrame.appendChild(placeholderText);
    component.appendChild(inputFrame);
    if (withLabel && variantConfig.description && variant === "default") {
      const descText = await createTextNode(
        variantConfig.description,
        FONT_SIZE.xs,
        FALLBACK_VALUES.fontWeight.normal
      );
      descText.name = "Description";
      descText.textAutoResize = "WIDTH_AND_HEIGHT";
      const descVar = getVariableByName(VAR_NAMES.text.subtle);
      if (descVar) {
        bindTextColorToVariable(descText, descVar.id);
      }
      component.appendChild(descText);
    }
    if (withLabel && variantConfig.errorMessage && variant === "error") {
      const errorText = await createTextNode(
        variantConfig.errorMessage,
        FONT_SIZE.xs,
        FALLBACK_VALUES.fontWeight.normal
      );
      errorText.name = "Error";
      errorText.textAutoResize = "WIDTH_AND_HEIGHT";
      const errorVar = getVariableByName(VAR_NAMES.text.danger);
      if (errorVar) {
        bindTextColorToVariable(errorText, errorVar.id);
      }
      component.appendChild(errorText);
    }
    return component;
  }
  async function generateInputComponents(page, startY) {
    if (startY === void 0) startY = 100;
    figma.currentPage = page;
    const components = [];
    const rowLabels = [];
    let columnHeaders = [];
    const componentGapX = 24;
    const componentGapY = GRID_LAYOUT.rowGap.medium;
    const headerRowHeight = GRID_LAYOUT.headerRowHeight;
    const labelColumnWidth = GRID_LAYOUT.labelColumnWidth.wide;
    const rowComponents = /* @__PURE__ */ new Map();
    let rowIndex = 0;
    for (let si = 0; si < SIZE_VALUES3.length; si++) {
      const size = SIZE_VALUES3[si];
      for (let wli = 0; wli < WITH_LABEL_VALUES.length; wli++) {
        const withLabel = WITH_LABEL_VALUES[wli];
        rowComponents.set(rowIndex, []);
        for (let vi = 0; vi < VARIANT_VALUES4.length; vi++) {
          const variant = VARIANT_VALUES4[vi];
          for (let sti = 0; sti < STATE_VALUES3.length; sti++) {
            const state = STATE_VALUES3[sti];
            const component = await createInputComponent(
              size,
              variant,
              state,
              withLabel
            );
            rowComponents.get(rowIndex).push(component);
            components.push(component);
          }
        }
        rowIndex++;
      }
    }
    const columnWidths = [];
    const rowHeights = [];
    const numColumns = VARIANT_VALUES4.length * STATE_VALUES3.length;
    const totalRows = SIZE_VALUES3.length * WITH_LABEL_VALUES.length;
    for (let colIdx = 0; colIdx < numColumns; colIdx++) {
      let maxColWidth = 0;
      for (let rowIdx = 0; rowIdx < totalRows; rowIdx++) {
        const row = rowComponents.get(rowIdx) || [];
        const comp = row[colIdx];
        if (comp && comp.width > maxColWidth) {
          maxColWidth = comp.width;
        }
      }
      columnWidths.push(maxColWidth);
    }
    for (let rowIdx = 0; rowIdx < totalRows; rowIdx++) {
      const row = rowComponents.get(rowIdx) || [];
      let maxRowHeight = 0;
      for (let colIdx = 0; colIdx < row.length; colIdx++) {
        const comp = row[colIdx];
        if (comp && comp.height > maxRowHeight) {
          maxRowHeight = comp.height;
        }
      }
      rowHeights.push(maxRowHeight);
    }
    let yOffset = headerRowHeight;
    let currentRowIndex = 0;
    for (let si2 = 0; si2 < SIZE_VALUES3.length; si2++) {
      const sizeValue = SIZE_VALUES3[si2];
      for (let wli2 = 0; wli2 < WITH_LABEL_VALUES.length; wli2++) {
        const withLabelValue = WITH_LABEL_VALUES[wli2];
        const row = rowComponents.get(currentRowIndex) || [];
        let xOffset = labelColumnWidth;
        rowLabels.push({
          y: yOffset,
          text: "size=" + sizeValue + ", withLabel=" + withLabelValue
        });
        for (let colIdx = 0; colIdx < row.length; colIdx++) {
          const comp = row[colIdx];
          comp.x = xOffset;
          comp.y = yOffset;
          if (currentRowIndex === 0) {
            const variantIdx = Math.floor(colIdx / STATE_VALUES3.length);
            const stateIdx = colIdx % STATE_VALUES3.length;
            const variantVal = VARIANT_VALUES4[variantIdx];
            const stateVal = STATE_VALUES3[stateIdx];
            columnHeaders.push({
              x: xOffset,
              text: "variant=" + variantVal + ", state=" + stateVal
            });
          }
          xOffset += columnWidths[colIdx] + componentGapX;
        }
        yOffset += rowHeights[currentRowIndex] + componentGapY;
        currentRowIndex++;
      }
    }
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "Input";
    componentSet.description = "Input component with size, variant, state, and withLabel properties. Use withLabel=false for bare inputs, withLabel=true for inputs with Field wrapper (label, description, error).";
    componentSet.layoutMode = "NONE";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height + headerRowHeight;
    const contentYOffset = SECTION_TITLE.height;
    const lightSection = createModeSection(page, "Input", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    const darkSection = createModeSection(page, "Input", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + headerRowHeight + contentYOffset;
    await createColumnHeaders(
      columnHeaders.map(function(h) {
        return { x: h.x + SECTION_PADDING, text: h.text };
      }),
      SECTION_PADDING + contentYOffset,
      lightSection.frame
    );
    for (let li = 0; li < rowLabels.length; li++) {
      const label = rowLabels[li];
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.md
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (let k = 0; k < components.length; k++) {
      const origComp = components[k];
      const instance = origComp.createInstance();
      instance.x = origComp.x + SECTION_PADDING + labelColumnWidth;
      instance.y = origComp.y + SECTION_PADDING + headerRowHeight + contentYOffset;
      darkSection.frame.appendChild(instance);
    }
    await createColumnHeaders(
      columnHeaders.map(function(h) {
        return { x: h.x + SECTION_PADDING, text: h.text };
      }),
      SECTION_PADDING + contentYOffset,
      darkSection.frame
    );
    for (let di = 0; di < rowLabels.length; di++) {
      const darkLabel = rowLabels[di];
      const darkLabelNode = await createRowLabel(
        darkLabel.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + darkLabel.y + GRID_LAYOUT.labelVerticalOffset.md
      );
      darkSection.frame.appendChild(darkLabelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2 + contentYOffset;
    lightSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    darkSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logComplete(
      "Generated Input ComponentSet with " + components.length + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }

  // src/generators/input-area.ts
  var inputRegistry2 = component_registry_default.components.Input;
  var inputProps2 = inputRegistry2.props;
  var inputStyling2 = inputRegistry2.styling;
  var inputAreaStyling = component_registry_default.components.InputArea.styling;
  var SIZE_VALUES4 = inputProps2.size.values;
  var VARIANT_VALUES5 = inputProps2.variant.values;
  function getSizeConfigFromRegistry3(size) {
    var _a6, _b3, _c3, _d2, _e2, _f2;
    const FALLBACK_INPUT_AREA_CONFIG = {
      xs: { minHeight: 60, width: 200 },
      sm: { minHeight: 72, width: 240 },
      base: { minHeight: 88, width: 320 },
      lg: { minHeight: 100, width: 360 }
    };
    const FALLBACK_INPUT_CONFIG = {
      paddingX: theme_data_default.tailwind.spacing.scale["3"],
      // px-3 = 12px
      fontSize: FONT_SIZE.lg,
      // 16px from theme-kumo.css
      borderRadius: BORDER_RADIUS.lg
      // 8px
    };
    const inputAreaSizeData = ((_a6 = inputAreaStyling == null ? void 0 : inputAreaStyling.sizeVariants) == null ? void 0 : _a6[size]) || FALLBACK_INPUT_AREA_CONFIG[size] || FALLBACK_INPUT_AREA_CONFIG.base;
    const inputSizeVariant = ((_b3 = inputStyling2 == null ? void 0 : inputStyling2.sizeVariants) == null ? void 0 : _b3[size]) || ((_c3 = inputStyling2 == null ? void 0 : inputStyling2.sizeVariants) == null ? void 0 : _c3.base);
    return {
      minHeight: inputAreaSizeData.minHeight,
      paddingX: ((_d2 = inputSizeVariant == null ? void 0 : inputSizeVariant.dimensions) == null ? void 0 : _d2.paddingX) || FALLBACK_INPUT_CONFIG.paddingX,
      paddingY: theme_data_default.tailwind.spacing.scale["2"],
      // py-2 = 8px for all sizes (InputArea-specific, not in registry)
      fontSize: ((_e2 = inputSizeVariant == null ? void 0 : inputSizeVariant.dimensions) == null ? void 0 : _e2.fontSize) || FALLBACK_INPUT_CONFIG.fontSize,
      borderRadius: ((_f2 = inputSizeVariant == null ? void 0 : inputSizeVariant.dimensions) == null ? void 0 : _f2.borderRadius) || FALLBACK_INPUT_CONFIG.borderRadius,
      width: inputAreaSizeData.width
    };
  }
  var SIZE_CONFIG4 = {
    xs: getSizeConfigFromRegistry3("xs"),
    sm: getSizeConfigFromRegistry3("sm"),
    base: getSizeConfigFromRegistry3("base"),
    lg: getSizeConfigFromRegistry3("lg")
  };
  var STATE_VALUES4 = ["default", "focus", "disabled"];
  var WITH_LABEL_VALUES2 = [false, true];
  var STATE_STYLES5 = {
    default: {
      ringVariable: VAR_NAMES.color.line,
      textColorVariable: VAR_NAMES.text.subtle
    },
    focus: {
      ringVariable: VAR_NAMES.color.brand,
      textColorVariable: VAR_NAMES.text.subtle
    },
    disabled: {
      ringVariable: VAR_NAMES.color.line,
      opacity: OPACITY.disabled,
      textColorVariable: VAR_NAMES.text.subtle
    }
  };
  var VARIANT_CONFIG4 = {
    default: {
      ringVariable: VAR_NAMES.color.line,
      label: "Message",
      description: "Enter your message here"
    },
    error: {
      ringVariable: VAR_NAMES.color.danger,
      label: "Message",
      errorMessage: "Please enter a valid message"
    }
  };
  async function createInputAreaComponent(size, variant, state, withLabel) {
    const sizeConfig = SIZE_CONFIG4[size] || SIZE_CONFIG4["base"];
    const variantConfig = VARIANT_CONFIG4[variant] || VARIANT_CONFIG4["default"];
    const stateStyle = STATE_STYLES5[state] || STATE_STYLES5["default"];
    const component = figma.createComponent();
    component.name = "size=" + size + ", variant=" + variant + ", state=" + state + ", withLabel=" + withLabel;
    component.description = "InputArea " + size + " " + variant + " in " + state + " state" + (withLabel ? " with Field wrapper" : " bare");
    component.layoutMode = "VERTICAL";
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "AUTO";
    component.counterAxisAlignItems = "MIN";
    component.itemSpacing = 4;
    component.fills = [];
    if (stateStyle.opacity !== void 0) {
      component.opacity = stateStyle.opacity;
    }
    if (withLabel && variantConfig.label) {
      const labelText = await createTextNode(
        variantConfig.label,
        FONT_SIZE.base,
        500
      );
      labelText.name = "Label";
      labelText.textAutoResize = "WIDTH_AND_HEIGHT";
      const labelVar = getVariableByName(VAR_NAMES.text.label);
      if (labelVar) {
        bindTextColorToVariable(labelText, labelVar.id);
      }
      component.appendChild(labelText);
    }
    const textareaFrame = figma.createFrame();
    textareaFrame.name = "Textarea";
    textareaFrame.layoutMode = "HORIZONTAL";
    textareaFrame.primaryAxisAlignItems = "MIN";
    textareaFrame.counterAxisAlignItems = "MIN";
    textareaFrame.primaryAxisSizingMode = "FIXED";
    textareaFrame.counterAxisSizingMode = "FIXED";
    textareaFrame.resize(sizeConfig.width, sizeConfig.minHeight);
    textareaFrame.itemSpacing = 8;
    textareaFrame.paddingLeft = sizeConfig.paddingX;
    textareaFrame.paddingRight = sizeConfig.paddingX;
    textareaFrame.paddingTop = sizeConfig.paddingY;
    textareaFrame.paddingBottom = sizeConfig.paddingY;
    textareaFrame.cornerRadius = sizeConfig.borderRadius;
    const bgVar = getVariableByName(VAR_NAMES.color.control);
    if (bgVar) {
      bindFillToVariable(textareaFrame, bgVar.id);
    }
    let ringVarName = variantConfig.ringVariable;
    if (state === "focus" && variant === "default") {
      ringVarName = VAR_NAMES.color.brand;
    } else if (state === "focus" && variant === "error") {
      ringVarName = VAR_NAMES.color.danger;
    }
    const ringVar = getVariableByName(ringVarName);
    if (ringVar) {
      bindStrokeToVariable(textareaFrame, ringVar.id, 1);
    }
    const placeholderValue = variant === "error" ? "Invalid content here..." : "Enter your message here...";
    const placeholderText = await createTextNode(
      placeholderValue,
      sizeConfig.fontSize,
      400
    );
    placeholderText.name = "Placeholder";
    placeholderText.textAutoResize = "WIDTH_AND_HEIGHT";
    const textColorVar = variant === "error" ? getVariableByName(VAR_NAMES.text.default) : getVariableByName(VAR_NAMES.text.subtle);
    if (textColorVar) {
      bindTextColorToVariable(placeholderText, textColorVar.id);
    }
    textareaFrame.appendChild(placeholderText);
    component.appendChild(textareaFrame);
    if (withLabel && variantConfig.description && variant === "default") {
      const descText = await createTextNode(
        variantConfig.description,
        FONT_SIZE.xs,
        400
      );
      descText.name = "Description";
      descText.textAutoResize = "WIDTH_AND_HEIGHT";
      const descVar = getVariableByName(VAR_NAMES.text.subtle);
      if (descVar) {
        bindTextColorToVariable(descText, descVar.id);
      }
      component.appendChild(descText);
    }
    if (withLabel && variantConfig.errorMessage && variant === "error") {
      const errorText = await createTextNode(
        variantConfig.errorMessage,
        FONT_SIZE.xs,
        400
      );
      errorText.name = "Error";
      errorText.textAutoResize = "WIDTH_AND_HEIGHT";
      const errorVar = getVariableByName(VAR_NAMES.text.danger);
      if (errorVar) {
        bindTextColorToVariable(errorText, errorVar.id);
      }
      component.appendChild(errorText);
    }
    return component;
  }
  async function generateInputAreaComponents(page, startY) {
    if (startY === void 0) startY = 100;
    figma.currentPage = page;
    const components = [];
    const rowLabels = [];
    let columnHeaders = [];
    const componentGapX = 24;
    const componentGapY = 40;
    const headerRowHeight = 24;
    const labelColumnWidth = 200;
    const rowComponents = /* @__PURE__ */ new Map();
    let rowIndex = 0;
    for (let si = 0; si < SIZE_VALUES4.length; si++) {
      const size = SIZE_VALUES4[si];
      for (let wli = 0; wli < WITH_LABEL_VALUES2.length; wli++) {
        const withLabel = WITH_LABEL_VALUES2[wli];
        rowComponents.set(rowIndex, []);
        for (let vi = 0; vi < VARIANT_VALUES5.length; vi++) {
          const variant = VARIANT_VALUES5[vi];
          for (let sti = 0; sti < STATE_VALUES4.length; sti++) {
            const state = STATE_VALUES4[sti];
            const component = await createInputAreaComponent(
              size,
              variant,
              state,
              withLabel
            );
            rowComponents.get(rowIndex).push(component);
            components.push(component);
          }
        }
        rowIndex++;
      }
    }
    const columnWidths = [];
    const rowHeights = [];
    const numColumns = VARIANT_VALUES5.length * STATE_VALUES4.length;
    const totalRows = SIZE_VALUES4.length * WITH_LABEL_VALUES2.length;
    for (let colIdx = 0; colIdx < numColumns; colIdx++) {
      let maxColWidth = 0;
      for (let rowIdx = 0; rowIdx < totalRows; rowIdx++) {
        const row = rowComponents.get(rowIdx) || [];
        const comp = row[colIdx];
        if (comp && comp.width > maxColWidth) {
          maxColWidth = comp.width;
        }
      }
      columnWidths.push(maxColWidth);
    }
    for (let rowIdx = 0; rowIdx < totalRows; rowIdx++) {
      const row = rowComponents.get(rowIdx) || [];
      let maxRowHeight = 0;
      for (let colIdx = 0; colIdx < row.length; colIdx++) {
        const comp = row[colIdx];
        if (comp && comp.height > maxRowHeight) {
          maxRowHeight = comp.height;
        }
      }
      rowHeights.push(maxRowHeight);
    }
    let yOffset = headerRowHeight;
    let currentRowIndex = 0;
    for (let si2 = 0; si2 < SIZE_VALUES4.length; si2++) {
      const sizeValue = SIZE_VALUES4[si2];
      for (let wli2 = 0; wli2 < WITH_LABEL_VALUES2.length; wli2++) {
        const withLabelValue = WITH_LABEL_VALUES2[wli2];
        const row = rowComponents.get(currentRowIndex) || [];
        let xOffset = labelColumnWidth;
        rowLabels.push({
          y: yOffset,
          text: "size=" + sizeValue + ", withLabel=" + withLabelValue
        });
        for (let colIdx = 0; colIdx < row.length; colIdx++) {
          const comp = row[colIdx];
          comp.x = xOffset;
          comp.y = yOffset;
          if (currentRowIndex === 0) {
            const variantIdx = Math.floor(colIdx / STATE_VALUES4.length);
            const stateIdx = colIdx % STATE_VALUES4.length;
            const variantVal = VARIANT_VALUES5[variantIdx];
            const stateVal = STATE_VALUES4[stateIdx];
            columnHeaders.push({
              x: xOffset,
              text: "variant=" + variantVal + ", state=" + stateVal
            });
          }
          xOffset += columnWidths[colIdx] + componentGapX;
        }
        yOffset += rowHeights[currentRowIndex] + componentGapY;
        currentRowIndex++;
      }
    }
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "InputArea";
    componentSet.description = "InputArea (textarea) component with size, variant, state, and withLabel properties. Use withLabel=false for bare textareas, withLabel=true for textareas with Field wrapper (label, description, error).";
    componentSet.layoutMode = "NONE";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height + headerRowHeight;
    const contentYOffset = SECTION_TITLE.height;
    const lightSection = createModeSection(page, "InputArea", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    const darkSection = createModeSection(page, "InputArea", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + headerRowHeight + contentYOffset;
    await createColumnHeaders(
      columnHeaders.map(function(h) {
        return { x: h.x + SECTION_PADDING, text: h.text };
      }),
      SECTION_PADDING + contentYOffset,
      lightSection.frame
    );
    for (let li = 0; li < rowLabels.length; li++) {
      const label = rowLabels[li];
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.md
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (let k = 0; k < components.length; k++) {
      const origComp = components[k];
      const instance = origComp.createInstance();
      instance.x = origComp.x + SECTION_PADDING + labelColumnWidth;
      instance.y = origComp.y + SECTION_PADDING + headerRowHeight + contentYOffset;
      darkSection.frame.appendChild(instance);
    }
    await createColumnHeaders(
      columnHeaders.map(function(h) {
        return { x: h.x + SECTION_PADDING, text: h.text };
      }),
      SECTION_PADDING + contentYOffset,
      darkSection.frame
    );
    for (let di = 0; di < rowLabels.length; di++) {
      const darkLabel = rowLabels[di];
      const darkLabelNode = await createRowLabel(
        darkLabel.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + darkLabel.y + GRID_LAYOUT.labelVerticalOffset.md
      );
      darkSection.frame.appendChild(darkLabelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2 + contentYOffset;
    lightSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    darkSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logComplete(
      "Generated InputArea ComponentSet with " + components.length + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }

  // src/generators/layer-card.ts
  var layerCardStyling = component_registry_default.components.LayerCard.styling;
  var FALLBACK_LAYER_CARD_CONFIG = {
    // FIGMA-SPECIFIC: Layout width for Figma canvas display, not from CSS
    width: 280,
    borderRadius: BORDER_RADIUS.lg,
    // 8px
    secondary: {
      paddingX: theme_data_default.tailwind.spacing.scale["2"],
      // 8px
      paddingY: theme_data_default.tailwind.spacing.scale["2"],
      // 8px
      gap: theme_data_default.tailwind.spacing.scale["2"],
      // 8px
      fontSize: FONT_SIZE.lg,
      // 16px from theme-kumo.css
      fontWeight: FALLBACK_VALUES.fontWeight.medium
      // 500
    },
    primary: {
      paddingX: theme_data_default.tailwind.spacing.scale["4"],
      // 16px
      paddingY: theme_data_default.tailwind.spacing.scale["4"],
      // 16px
      paddingRight: theme_data_default.tailwind.spacing.scale["3"],
      // 12px
      gap: theme_data_default.tailwind.spacing.scale["2"],
      // 8px
      fontSize: FONT_SIZE.lg,
      // 16px from theme-kumo.css
      fontWeight: FALLBACK_VALUES.fontWeight.normal,
      // 400
      borderRadius: BORDER_RADIUS.lg
      // 8px
    }
  };
  function getConfigFromRegistry() {
    var _a6, _b3, _c3, _d2, _e2, _f2, _g2, _h2, _i2, _j2, _k2, _l2, _m2, _n2;
    if (!layerCardStyling) return FALLBACK_LAYER_CARD_CONFIG;
    return {
      width: ((_a6 = layerCardStyling.container) == null ? void 0 : _a6.width) || FALLBACK_LAYER_CARD_CONFIG.width,
      borderRadius: ((_b3 = layerCardStyling.container) == null ? void 0 : _b3.borderRadius) || FALLBACK_LAYER_CARD_CONFIG.borderRadius,
      secondary: {
        paddingX: ((_c3 = layerCardStyling.secondary) == null ? void 0 : _c3.paddingX) || FALLBACK_LAYER_CARD_CONFIG.secondary.paddingX,
        paddingY: ((_d2 = layerCardStyling.secondary) == null ? void 0 : _d2.paddingY) || FALLBACK_LAYER_CARD_CONFIG.secondary.paddingY,
        gap: ((_e2 = layerCardStyling.secondary) == null ? void 0 : _e2.gap) || FALLBACK_LAYER_CARD_CONFIG.secondary.gap,
        fontSize: ((_f2 = layerCardStyling.secondary) == null ? void 0 : _f2.fontSize) || FALLBACK_LAYER_CARD_CONFIG.secondary.fontSize,
        fontWeight: ((_g2 = layerCardStyling.secondary) == null ? void 0 : _g2.fontWeight) || FALLBACK_LAYER_CARD_CONFIG.secondary.fontWeight
      },
      primary: {
        paddingX: ((_h2 = layerCardStyling.primary) == null ? void 0 : _h2.paddingX) || FALLBACK_LAYER_CARD_CONFIG.primary.paddingX,
        paddingY: ((_i2 = layerCardStyling.primary) == null ? void 0 : _i2.paddingY) || FALLBACK_LAYER_CARD_CONFIG.primary.paddingY,
        paddingRight: ((_j2 = layerCardStyling.primary) == null ? void 0 : _j2.paddingRight) || FALLBACK_LAYER_CARD_CONFIG.primary.paddingRight,
        gap: ((_k2 = layerCardStyling.primary) == null ? void 0 : _k2.gap) || FALLBACK_LAYER_CARD_CONFIG.primary.gap,
        fontSize: ((_l2 = layerCardStyling.primary) == null ? void 0 : _l2.fontSize) || FALLBACK_LAYER_CARD_CONFIG.primary.fontSize,
        fontWeight: ((_m2 = layerCardStyling.primary) == null ? void 0 : _m2.fontWeight) || FALLBACK_LAYER_CARD_CONFIG.primary.fontWeight,
        borderRadius: ((_n2 = layerCardStyling.primary) == null ? void 0 : _n2.borderRadius) || FALLBACK_LAYER_CARD_CONFIG.primary.borderRadius
      }
    };
  }
  var LAYER_CARD_CONFIG = getConfigFromRegistry();
  async function createLayerCardComponent() {
    console.log("LayerCard: Creating component...");
    const config = LAYER_CARD_CONFIG;
    const component = figma.createComponent();
    console.log("LayerCard: Component created");
    component.name = "default";
    component.description = "LayerCard - A layered card component with secondary header and primary content area";
    component.layoutMode = "VERTICAL";
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "FIXED";
    component.resizeWithoutConstraints(config.width, 100);
    component.itemSpacing = 0;
    component.cornerRadius = config.borderRadius;
    const rootBgVar = getVariableByName(VAR_NAMES.color.elevated);
    if (rootBgVar) {
      bindFillToVariable(component, rootBgVar.id);
    } else {
      console.log(
        "LayerCard: color-kumo-elevated variable not found, using fallback"
      );
      const fallbackBgVar = getVariableByName(VAR_NAMES.color.base);
      if (fallbackBgVar) {
        bindFillToVariable(component, fallbackBgVar.id);
      }
    }
    const rootRingVar = getVariableByName(VAR_NAMES.color.line);
    if (rootRingVar) {
      bindStrokeToVariable(component, rootRingVar.id, 1);
    }
    const secondaryFrame = figma.createFrame();
    secondaryFrame.name = "Secondary";
    secondaryFrame.layoutMode = "HORIZONTAL";
    secondaryFrame.primaryAxisAlignItems = "SPACE_BETWEEN";
    secondaryFrame.counterAxisAlignItems = "CENTER";
    secondaryFrame.primaryAxisSizingMode = "FIXED";
    secondaryFrame.counterAxisSizingMode = "AUTO";
    secondaryFrame.paddingLeft = config.secondary.paddingX;
    secondaryFrame.paddingRight = config.secondary.paddingX;
    secondaryFrame.paddingTop = config.secondary.paddingY;
    secondaryFrame.paddingBottom = config.secondary.paddingY;
    secondaryFrame.itemSpacing = config.secondary.gap;
    secondaryFrame.fills = [];
    console.log("LayerCard: Creating secondary text...");
    const secondaryText = await createTextNode(
      "Next Steps",
      config.secondary.fontSize,
      config.secondary.fontWeight
    );
    console.log("LayerCard: Secondary text created");
    secondaryText.name = "Title";
    secondaryText.textAutoResize = "WIDTH_AND_HEIGHT";
    const secondaryTextVar = getVariableByName(VAR_NAMES.text.strong);
    if (secondaryTextVar) {
      bindTextColorToVariable(secondaryText, secondaryTextVar.id);
    }
    const iconButtonFrame = figma.createFrame();
    iconButtonFrame.name = "Action Button";
    iconButtonFrame.layoutMode = "HORIZONTAL";
    iconButtonFrame.primaryAxisAlignItems = "CENTER";
    iconButtonFrame.counterAxisAlignItems = "CENTER";
    iconButtonFrame.resize(28, 28);
    iconButtonFrame.cornerRadius = 4;
    iconButtonFrame.fills = [];
    const arrowIcon = createIconInstance(DEFAULT_ICONS.arrowRight, 16);
    if (arrowIcon) {
      arrowIcon.name = "Icon";
      bindIconColor(arrowIcon, "text-kumo-strong");
      iconButtonFrame.appendChild(arrowIcon);
    } else {
      console.log("LayerCard: Arrow icon not found, using placeholder");
      const arrowPlaceholder = figma.createFrame();
      arrowPlaceholder.name = "Arrow Placeholder";
      arrowPlaceholder.resize(16, 16);
      arrowPlaceholder.fills = [];
      const arrowBorderVar = getVariableByName(VAR_NAMES.color.line);
      if (arrowBorderVar) {
        bindStrokeToVariable(arrowPlaceholder, arrowBorderVar.id, 1);
      }
      iconButtonFrame.appendChild(arrowPlaceholder);
    }
    secondaryFrame.appendChild(secondaryText);
    secondaryFrame.appendChild(iconButtonFrame);
    component.appendChild(secondaryFrame);
    secondaryFrame.layoutSizingHorizontal = "FILL";
    const primaryFrame = figma.createFrame();
    primaryFrame.name = "Primary";
    primaryFrame.layoutMode = "VERTICAL";
    primaryFrame.primaryAxisAlignItems = "MIN";
    primaryFrame.counterAxisAlignItems = "MIN";
    primaryFrame.primaryAxisSizingMode = "AUTO";
    primaryFrame.counterAxisSizingMode = "AUTO";
    primaryFrame.paddingLeft = config.primary.paddingX;
    primaryFrame.paddingRight = config.primary.paddingRight;
    primaryFrame.paddingTop = config.primary.paddingY;
    primaryFrame.paddingBottom = config.primary.paddingY;
    primaryFrame.itemSpacing = config.primary.gap;
    primaryFrame.cornerRadius = config.primary.borderRadius;
    let primaryBgVar = getVariableByName(VAR_NAMES.color.base);
    if (!primaryBgVar) {
      primaryBgVar = getVariableByName(VAR_NAMES.color.base);
    }
    if (primaryBgVar) {
      bindFillToVariable(primaryFrame, primaryBgVar.id);
    }
    const primaryRingVar = getVariableByName(VAR_NAMES.color.fill);
    if (primaryRingVar) {
      bindStrokeToVariable(primaryFrame, primaryRingVar.id, 1);
    } else {
      console.log("LayerCard: No ring variable found for primary section");
    }
    console.log("LayerCard: Creating primary text...");
    const primaryText = await createTextNode(
      "Get started with Kumo",
      config.primary.fontSize,
      config.primary.fontWeight
    );
    console.log("LayerCard: Primary text created");
    primaryText.name = "Content";
    primaryText.textAutoResize = "WIDTH_AND_HEIGHT";
    const primaryTextVar = getVariableByName(VAR_NAMES.text.default);
    if (primaryTextVar) {
      bindTextColorToVariable(primaryText, primaryTextVar.id);
    }
    primaryFrame.appendChild(primaryText);
    component.appendChild(primaryFrame);
    primaryFrame.layoutSizingHorizontal = "FILL";
    console.log("LayerCard: Component assembly complete");
    return component;
  }
  async function generateLayerCardComponents(page, startY) {
    if (startY === void 0) startY = 100;
    console.log("LayerCard: Starting generation at Y=" + startY);
    try {
      figma.currentPage = page;
      const components = [];
      const rowLabels = [];
      const labelColumnWidth = 160;
      console.log("LayerCard: Calling createLayerCardComponent...");
      const component = await createLayerCardComponent();
      console.log("LayerCard: Component returned, setting position...");
      component.x = labelColumnWidth;
      component.y = 0;
      rowLabels.push({ y: 0, text: "LayerCard" });
      components.push(component);
      console.log("LayerCard: Combining as variants...");
      const componentSet = figma.combineAsVariants(components, page);
      console.log("LayerCard: ComponentSet created");
      componentSet.name = "LayerCard";
      componentSet.description = "LayerCard - A layered card component with Secondary (header) and Primary (content) sections. Use LayerCard.Secondary for the header area and LayerCard.Primary for the main content.";
      componentSet.layoutMode = "NONE";
      const contentWidth = componentSet.width + labelColumnWidth;
      const contentHeight = componentSet.height;
      const contentYOffset = SECTION_TITLE.height;
      const lightSection = createModeSection(page, "LayerCard", "light");
      lightSection.frame.resize(
        contentWidth + SECTION_PADDING * 2,
        contentHeight + SECTION_PADDING * 2 + contentYOffset
      );
      const darkSection = createModeSection(page, "LayerCard", "dark");
      darkSection.frame.resize(
        contentWidth + SECTION_PADDING * 2,
        contentHeight + SECTION_PADDING * 2 + contentYOffset
      );
      lightSection.frame.appendChild(componentSet);
      componentSet.x = SECTION_PADDING + labelColumnWidth;
      componentSet.y = SECTION_PADDING + contentYOffset;
      for (let li = 0; li < rowLabels.length; li++) {
        const label = rowLabels[li];
        const labelNode = await createRowLabel(
          label.text,
          SECTION_PADDING,
          SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.md
        );
        lightSection.frame.appendChild(labelNode);
      }
      for (let k = 0; k < components.length; k++) {
        const origComp = components[k];
        const instance = origComp.createInstance();
        instance.x = origComp.x + SECTION_PADDING + labelColumnWidth;
        instance.y = origComp.y + SECTION_PADDING + contentYOffset;
        darkSection.frame.appendChild(instance);
      }
      for (let di = 0; di < rowLabels.length; di++) {
        const darkLabel = rowLabels[di];
        const darkLabelNode = await createRowLabel(
          darkLabel.text,
          SECTION_PADDING,
          SECTION_PADDING + contentYOffset + darkLabel.y + GRID_LAYOUT.labelVerticalOffset.md
        );
        darkSection.frame.appendChild(darkLabelNode);
      }
      const totalWidth = contentWidth + SECTION_PADDING * 2;
      const totalHeight = contentHeight + SECTION_PADDING * 2 + contentYOffset;
      lightSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
      darkSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
      lightSection.frame.x = SECTION_LAYOUT.startX;
      lightSection.frame.y = startY;
      darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
      darkSection.frame.y = startY;
      console.log("Generated LayerCard ComponentSet (light + dark)");
      console.log(
        "LayerCard dimensions: " + totalWidth + "x" + totalHeight + " at Y=" + startY
      );
      return startY + totalHeight + SECTION_GAP;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      const errorStack = error instanceof Error ? error.stack : "";
      console.error("LayerCard generation failed: " + errorMessage);
      console.error("Stack: " + errorStack);
      throw error;
    }
  }

  // src/generators/label.ts
  var labelComponent = component_registry_default.components.Label;
  var LABEL_CONFIGS = [
    { showOptional: false, showTooltip: false },
    { showOptional: true, showTooltip: false },
    { showOptional: false, showTooltip: true },
    { showOptional: true, showTooltip: true }
  ];
  function getLabelLayoutConfig() {
    return {
      layoutMode: "HORIZONTAL",
      primaryAxisAlignItems: "MIN",
      counterAxisAlignItems: "CENTER",
      primaryAxisSizingMode: "AUTO",
      counterAxisSizingMode: "AUTO",
      itemSpacing: SPACING.xs
      // gap-1 = 4px
    };
  }
  function getLabelTextConfig() {
    return {
      // Main label text: text-base font-medium text-kumo-default
      main: {
        fontSize: FONT_SIZE.base,
        // 14px
        fontWeight: FALLBACK_VALUES.fontWeight.medium,
        // 500
        textVariable: VAR_NAMES.text.default
      },
      // Optional indicator: font-normal text-kumo-subtle
      optional: {
        fontSize: FONT_SIZE.base,
        // 14px
        fontWeight: FALLBACK_VALUES.fontWeight.normal,
        // 400
        textVariable: VAR_NAMES.text.strong
      }
    };
  }
  function getLabelIconConfig() {
    return {
      name: "ph-info",
      size: FALLBACK_VALUES.iconSize.sm,
      // size-4 = 16px
      colorVariable: VAR_NAMES.text.strong
    };
  }
  function getLabelCompleteConfig(config) {
    return {
      showOptional: config.showOptional,
      showTooltip: config.showTooltip,
      layoutConfig: getLabelLayoutConfig(),
      textConfig: getLabelTextConfig(),
      iconConfig: config.showTooltip ? getLabelIconConfig() : null
    };
  }
  function getVariantName(config) {
    const parts = [];
    parts.push(`showOptional=${config.showOptional}`);
    parts.push(`showTooltip=${config.showTooltip}`);
    return parts.join(", ");
  }
  function getRowLabel(config) {
    const parts = [];
    if (config.showOptional) parts.push("optional");
    if (config.showTooltip) parts.push("tooltip");
    if (parts.length === 0) return "default";
    return parts.join(" + ");
  }
  async function createLabelComponent(config) {
    const completeConfig = getLabelCompleteConfig(config);
    const layoutConfig = completeConfig.layoutConfig;
    const textConfig = completeConfig.textConfig;
    const component = figma.createComponent();
    component.name = getVariantName(config);
    component.description = `Label with showOptional=${config.showOptional}, showTooltip=${config.showTooltip}`;
    component.layoutMode = layoutConfig.layoutMode;
    component.primaryAxisAlignItems = layoutConfig.primaryAxisAlignItems;
    component.counterAxisAlignItems = layoutConfig.counterAxisAlignItems;
    component.primaryAxisSizingMode = layoutConfig.primaryAxisSizingMode;
    component.counterAxisSizingMode = layoutConfig.counterAxisSizingMode;
    component.itemSpacing = layoutConfig.itemSpacing;
    component.fills = [];
    const mainText = await createTextNode(
      "Label",
      textConfig.main.fontSize,
      textConfig.main.fontWeight
    );
    mainText.name = "Label Text";
    const mainTextVar = getVariableByName(textConfig.main.textVariable);
    if (mainTextVar) {
      bindTextColorToVariable(mainText, mainTextVar.id);
    }
    component.appendChild(mainText);
    if (config.showOptional) {
      const optionalText = await createTextNode(
        "(optional)",
        textConfig.optional.fontSize,
        textConfig.optional.fontWeight
      );
      optionalText.name = "Optional Indicator";
      const optionalTextVar = getVariableByName(textConfig.optional.textVariable);
      if (optionalTextVar) {
        bindTextColorToVariable(optionalText, optionalTextVar.id);
      }
      component.appendChild(optionalText);
    }
    if (config.showTooltip && completeConfig.iconConfig) {
      const iconInstance = createIconInstance(
        completeConfig.iconConfig.name,
        completeConfig.iconConfig.size
      );
      if (iconInstance) {
        iconInstance.name = "Tooltip Icon";
        bindIconColor(iconInstance, completeConfig.iconConfig.colorVariable);
        component.appendChild(iconInstance);
      }
    }
    return component;
  }
  async function generateLabelComponents(page, startY = 100) {
    figma.currentPage = page;
    const components = [];
    const rowLabels = [];
    const rowGap = GRID_LAYOUT.rowGap.medium;
    const labelColumnWidth = GRID_LAYOUT.labelColumnWidth.medium;
    let currentY = 0;
    for (let i = 0; i < LABEL_CONFIGS.length; i++) {
      const config = LABEL_CONFIGS[i];
      const component = await createLabelComponent(config);
      rowLabels.push({ y: currentY, text: getRowLabel(config) });
      component.x = labelColumnWidth;
      component.y = currentY;
      currentY += component.height + rowGap;
      components.push(component);
    }
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "Label";
    componentSet.description = "Label component with optional indicator and tooltip icon. Used for form field labels.";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height;
    const contentYOffset = SECTION_TITLE.height;
    const lightSection = createModeSection(page, "Label", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    const darkSection = createModeSection(page, "Label", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + contentYOffset;
    for (const label of rowLabels) {
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.sm
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (const component of components) {
      const instance = component.createInstance();
      instance.x = component.x + SECTION_PADDING + labelColumnWidth;
      instance.y = component.y + SECTION_PADDING + contentYOffset;
      darkSection.frame.appendChild(instance);
    }
    for (const label of rowLabels) {
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.sm
      );
      darkSection.frame.appendChild(labelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2 + contentYOffset;
    lightSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    darkSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logInfo(
      "\u2705 Generated Label ComponentSet with " + components.length + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }

  // src/generators/link.ts
  var linkComponent = component_registry_default.components.Link;
  var linkProps = linkComponent.props;
  var variantProp6 = linkProps.variant;
  var UNDERLINE_OPACITY = {
    light: 0.35,
    // color-mix(in oklch, currentColor 35%, transparent)
    dark: 0.65
    // color-mix(in oklch, currentColor 65%, transparent)
  };
  function getLinkParsedVariantStyles(variant) {
    const classes = variantProp6.classes[variant] || "";
    return {
      variant,
      classes,
      description: variantProp6.descriptions[variant] || "",
      // Link uses text-primary or text-current classes
      hasUnderline: classes.includes("underline"),
      // Check if variant uses link-current class (has semi-transparent underline)
      hasLinkCurrentClass: classes.includes("link-current"),
      textColor: classes.includes("text-current") ? "current" : "primary"
    };
  }
  async function createLinkComponent(variant, mode) {
    const variantData = getLinkParsedVariantStyles(variant);
    const component = figma.createComponent();
    component.name = "variant=" + variant;
    component.description = variantData.description;
    component.layoutMode = "VERTICAL";
    component.primaryAxisAlignItems = "MIN";
    component.counterAxisAlignItems = "MIN";
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "AUTO";
    component.itemSpacing = 0;
    component.fills = [];
    const textNode = await createTextNode("Link text", FONT_SIZE.base, 400);
    textNode.name = "Label";
    let textColorVar;
    if (variantData.textColor === "current") {
      textColorVar = getVariableByName(VAR_NAMES.text.default);
    } else {
      textColorVar = getVariableByName(VAR_NAMES.text.link);
    }
    if (textColorVar) {
      bindTextColorToVariable(textNode, textColorVar.id);
    }
    component.appendChild(textNode);
    if (variantData.hasUnderline && variantData.hasLinkCurrentClass) {
      const underlineOpacity = UNDERLINE_OPACITY[mode];
      const underline = figma.createRectangle();
      underline.name = "Underline";
      const underlineHeight = 1;
      underline.resize(textNode.width, underlineHeight);
      if (textColorVar) {
        const variable = figma.variables.getVariableById(textColorVar.id);
        if (variable) {
          let underlineFill = {
            type: "SOLID",
            color: { r: 0, g: 0.5, b: 1 },
            // Fallback
            opacity: underlineOpacity
          };
          underlineFill = figma.variables.setBoundVariableForPaint(
            underlineFill,
            "color",
            variable
          );
          underline.fills = [underlineFill];
        }
      }
      component.itemSpacing = -2;
      component.appendChild(underline);
      underline.layoutSizingHorizontal = "FILL";
    } else if (variantData.hasUnderline) {
      textNode.textDecoration = "UNDERLINE";
    }
    return component;
  }
  async function generateLinkComponents(page, startY) {
    if (startY === void 0) startY = 100;
    figma.currentPage = page;
    const variants = variantProp6.values;
    const components = [];
    const rowLabels = [];
    const rowGap = GRID_LAYOUT.rowGap.medium;
    const labelColumnWidth = GRID_LAYOUT.labelColumnWidth.medium;
    let currentY = 0;
    for (let i = 0; i < variants.length; i++) {
      const variant = variants[i];
      const component = await createLinkComponent(variant, "light");
      rowLabels.push({ y: currentY, text: "variant=" + variant });
      component.x = labelColumnWidth;
      component.y = currentY;
      currentY += component.height + rowGap;
      components.push(component);
    }
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "Link";
    componentSet.description = "Link component with variant styles for navigation";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height;
    const contentYOffset = SECTION_TITLE.height;
    const lightSection = createModeSection(page, "Link", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    const darkSection = createModeSection(page, "Link", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + contentYOffset;
    for (const label of rowLabels) {
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.sm
        // Small offset to vertically center with link text
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (const component of components) {
      const instance = component.createInstance();
      instance.x = component.x + SECTION_PADDING + labelColumnWidth;
      instance.y = component.y + SECTION_PADDING + contentYOffset;
      darkSection.frame.appendChild(instance);
    }
    for (const label of rowLabels) {
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.sm
      );
      darkSection.frame.appendChild(labelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2 + contentYOffset;
    lightSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    darkSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logInfo(
      "\u2705 Generated Link ComponentSet with " + variants.length + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }

  // src/generated/loader-data.json
  var loader_data_default = {
    viewBox: "0 0 24 24",
    width: 24,
    height: 24,
    circles: [
      {
        cx: 12,
        cy: 12,
        r: 9.5,
        fill: "none",
        strokeWidth: 2,
        strokeLinecap: "round",
        strokeDasharray: "42 150",
        strokeDashoffset: "-16"
      },
      {
        cx: 12,
        cy: 12,
        r: 9.5,
        fill: "none",
        opacity: 0.1,
        strokeWidth: 2,
        strokeLinecap: "round"
      }
    ],
    sizes: {
      sm: {
        value: 16,
        description: "Small loader for inline use"
      },
      base: {
        value: 24,
        description: "Default loader size"
      },
      lg: {
        value: 32,
        description: "Large loader for prominent loading states"
      }
    },
    svgString: '<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">\n  <circle\n    cx="12"\n    cy="12"\n    r="9.5"\n    fill="none"\n    stroke="currentColor"\n    stroke-width="2"\n    stroke-linecap="round"\n    opacity="0.1"\n  />\n  <path\n    d="M 12 2.5 A 9.5 9.5 0 1 1 3.072920102533871 15.249191361593855"\n    fill="none"\n    stroke="currentColor"\n    stroke-width="2"\n    stroke-linecap="round"\n  />\n</svg>'
  };

  // src/generators/loader.ts
  async function createLoaderComponent(size) {
    const sizeConfig = loader_data_default.sizes[size];
    const sizeValue = sizeConfig.value;
    const component = figma.createComponent();
    component.name = "size=" + size;
    component.description = sizeConfig.description;
    component.resize(sizeValue, sizeValue);
    component.fills = [];
    component.layoutMode = "HORIZONTAL";
    component.primaryAxisAlignItems = "CENTER";
    component.counterAxisAlignItems = "CENTER";
    const svgString = loader_data_default.svgString;
    try {
      const svgNode = figma.createNodeFromSvg(svgString);
      svgNode.name = "Spinner";
      svgNode.resize(sizeValue, sizeValue);
      svgNode.constraints = {
        horizontal: "SCALE",
        vertical: "SCALE"
      };
      const strokeVar = getVariableByName(VAR_NAMES.text.default);
      if (strokeVar) {
        traverseAndBindStrokes(svgNode, strokeVar.id);
      }
      component.appendChild(svgNode);
    } catch (error) {
      console.error("Failed to create SVG node for Loader:", error);
      const fallbackCircle = figma.createEllipse();
      fallbackCircle.name = "Fallback";
      fallbackCircle.resize(sizeValue - 4, sizeValue - 4);
      fallbackCircle.x = 2;
      fallbackCircle.y = 2;
      fallbackCircle.fills = [];
      fallbackCircle.strokes = [{ type: "SOLID", color: COLORS.placeholder }];
      fallbackCircle.strokeWeight = 2;
      component.appendChild(fallbackCircle);
    }
    return component;
  }
  function traverseAndBindStrokes(node, variableId) {
    if (node.type === "VECTOR" || node.type === "ELLIPSE" || node.type === "RECTANGLE" || node.type === "LINE" || node.type === "POLYGON" || node.type === "STAR") {
      const strokeNode = node;
      if (strokeNode.strokes && strokeNode.strokes.length > 0) {
        const strokeWeight = typeof strokeNode.strokeWeight === "number" ? strokeNode.strokeWeight : 1;
        bindStrokeToVariable(node, variableId, strokeWeight);
      }
    }
    if (node.type === "FRAME" || node.type === "GROUP") {
      const containerNode = node;
      for (let i = 0; i < containerNode.children.length; i++) {
        traverseAndBindStrokes(containerNode.children[i], variableId);
      }
    }
  }
  async function generateLoaderComponents(page, startY) {
    if (startY === void 0) startY = 100;
    logStart("Loader", "Y=" + startY);
    try {
      figma.currentPage = page;
      const sizes = Object.keys(loader_data_default.sizes);
      const components = [];
      const rowLabels = [];
      const labelColumnWidth = 120;
      const componentGap = 24;
      let currentY = 0;
      for (let i = 0; i < sizes.length; i++) {
        const size = sizes[i];
        const sizeValue = loader_data_default.sizes[size].value;
        logProgress("Loader", "Creating size=" + size);
        const component = await createLoaderComponent(size);
        component.x = labelColumnWidth;
        component.y = currentY;
        rowLabels.push({ y: currentY, text: "size=" + size });
        components.push(component);
        currentY += sizeValue + componentGap;
      }
      logProgress("Loader", "Combining as variants...");
      const componentSet = figma.combineAsVariants(components, page);
      componentSet.name = "Loader";
      componentSet.description = "Loader - Circular loading spinner. Sizes: sm (16px), base (24px), lg (32px). Uses currentColor for stroke, so set text color on parent to change color. Static representation of animated spinner from loader.tsx.";
      componentSet.layoutMode = "NONE";
      const contentWidth = componentSet.width + labelColumnWidth;
      const contentHeight = componentSet.height;
      const contentYOffset = SECTION_TITLE.height;
      const lightSection = createModeSection(page, "Loader", "light");
      lightSection.frame.resize(
        contentWidth + SECTION_PADDING * 2,
        contentHeight + SECTION_PADDING * 2 + contentYOffset
      );
      const darkSection = createModeSection(page, "Loader", "dark");
      darkSection.frame.resize(
        contentWidth + SECTION_PADDING * 2,
        contentHeight + SECTION_PADDING * 2 + contentYOffset
      );
      lightSection.frame.appendChild(componentSet);
      componentSet.x = SECTION_PADDING + labelColumnWidth;
      componentSet.y = SECTION_PADDING + contentYOffset;
      for (let li = 0; li < rowLabels.length; li++) {
        const label = rowLabels[li];
        const labelNode = await createRowLabel(
          label.text,
          SECTION_PADDING,
          SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.sm
        );
        lightSection.frame.appendChild(labelNode);
      }
      for (let k = 0; k < components.length; k++) {
        const origComp = components[k];
        const instance = origComp.createInstance();
        instance.x = SECTION_PADDING + labelColumnWidth;
        instance.y = origComp.y + SECTION_PADDING + contentYOffset;
        darkSection.frame.appendChild(instance);
      }
      for (let di = 0; di < rowLabels.length; di++) {
        const darkLabel = rowLabels[di];
        const darkLabelNode = await createRowLabel(
          darkLabel.text,
          SECTION_PADDING,
          SECTION_PADDING + contentYOffset + darkLabel.y + GRID_LAYOUT.labelVerticalOffset.sm
        );
        darkSection.frame.appendChild(darkLabelNode);
      }
      const totalWidth = contentWidth + SECTION_PADDING * 2;
      const totalHeight = contentHeight + SECTION_PADDING * 2 + contentYOffset;
      lightSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
      darkSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
      lightSection.frame.x = SECTION_LAYOUT.startX;
      lightSection.frame.y = startY;
      darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
      darkSection.frame.y = startY;
      logComplete(
        "Generated Loader ComponentSet with " + sizes.length + " variants (light + dark)"
      );
      return startY + totalHeight + SECTION_GAP;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      const errorStack = error instanceof Error ? error.stack : "";
      console.error("Loader generation failed: " + errorMessage);
      console.error("Stack: " + errorStack);
      throw error;
    }
  }

  // src/generators/link-button.ts
  var buttonProps2 = component_registry_default.components.Button.props;
  var variantProp7 = buttonProps2.variant;
  var sizeProp7 = buttonProps2.size;
  async function createLinkButtonComponent(variant, size, hasIcon) {
    const variantClasses = variantProp7.classes[variant] || "";
    const sizeClasses = sizeProp7.classes[size] || "";
    const variantDesc = variantProp7.descriptions[variant] || "";
    const sizeDesc = sizeProp7.descriptions[size] || "";
    const variantStyles = parseTailwindClasses(variantClasses);
    const sizeStyles = parseTailwindClasses(sizeClasses);
    const component = figma.createComponent();
    component.name = "variant=" + variant + ", size=" + size + ", hasIcon=" + hasIcon;
    component.description = variantDesc + ". " + sizeDesc;
    component.layoutMode = "HORIZONTAL";
    component.primaryAxisAlignItems = "CENTER";
    component.counterAxisAlignItems = "CENTER";
    component.paddingLeft = sizeStyles.paddingX || FALLBACK_VALUES.padding.horizontal;
    component.paddingRight = sizeStyles.paddingX || FALLBACK_VALUES.padding.horizontal;
    component.paddingTop = 0;
    component.paddingBottom = 0;
    component.itemSpacing = sizeStyles.gap || FALLBACK_VALUES.gap.standard;
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "FIXED";
    component.resize(100, sizeStyles.height || FALLBACK_VALUES.height.base);
    const cornerRadius = sizeStyles.borderRadius !== void 0 ? sizeStyles.borderRadius : 8;
    component.cornerRadius = cornerRadius;
    if (variantStyles.fillVariable) {
      const fillVar = getVariableByName(variantStyles.fillVariable);
      if (fillVar) {
        bindFillToVariable(component, fillVar.id);
      }
    } else {
      component.fills = [];
    }
    if (variantStyles.hasBorder && variantStyles.strokeVariable) {
      const strokeVar = getVariableByName(variantStyles.strokeVariable);
      if (strokeVar) {
        bindStrokeToVariable(component, strokeVar.id, 1);
      }
    }
    if (hasIcon) {
      const icon = getButtonIcon(DEFAULT_ICONS.arrowRight, size);
      if (variantStyles.isWhiteText) {
        bindIconColor(icon, "text-white");
      } else if (variantStyles.textVariable) {
        bindIconColor(icon, variantStyles.textVariable);
      } else {
        bindIconColor(icon, "text-kumo-default");
      }
      component.appendChild(icon);
    }
    const fontWeight = FALLBACK_VALUES.fontWeight.medium;
    const textNode = await createTextNode(
      "Link Button",
      sizeStyles.fontSize || FALLBACK_VALUES.fontSize,
      fontWeight
    );
    textNode.name = "Label";
    if (variantStyles.isWhiteText) {
      setWhiteTextColor(textNode);
    } else if (variantStyles.textVariable) {
      const textVar = getVariableByName(variantStyles.textVariable);
      if (textVar) {
        bindTextColorToVariable(textNode, textVar.id);
      }
    }
    component.appendChild(textNode);
    return component;
  }
  async function generateLinkButtonComponents(page, startY) {
    if (startY === void 0) startY = 100;
    figma.currentPage = page;
    const variants = variantProp7.values;
    const sizes = sizeProp7.values;
    const hasIconOptions = [false, true];
    const components = [];
    const rowLabels = [];
    let columnHeaders = [];
    let columnHeadersRecorded = false;
    const componentGap = 20;
    const iconGap = 40;
    const rowGap = 80;
    const headerRowHeight = 24;
    const labelColumnWidth = 220;
    for (let v = 0; v < variants.length; v++) {
      rowLabels.push({
        y: v * rowGap + headerRowHeight,
        text: "variant=" + variants[v]
      });
      for (let hi = 0; hi < hasIconOptions.length; hi++) {
        let currentX = labelColumnWidth + hi * (sizes.length * 140 + iconGap);
        for (let sz = 0; sz < sizes.length; sz++) {
          const component = await createLinkButtonComponent(
            variants[v],
            sizes[sz],
            hasIconOptions[hi]
          );
          component.x = currentX;
          component.y = v * rowGap + headerRowHeight;
          if (!columnHeadersRecorded) {
            const headerText = "size=" + sizes[sz] + (hasIconOptions[hi] ? " +icon" : "");
            columnHeaders.push({ x: currentX, text: headerText });
          }
          currentX = currentX + component.width + componentGap;
          components.push(component);
        }
      }
      if (!columnHeadersRecorded) {
        columnHeadersRecorded = true;
      }
    }
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "LinkButton";
    componentSet.description = "LinkButton component for navigation with variant, size, and icon options";
    componentSet.layoutMode = "NONE";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height + headerRowHeight;
    const contentYOffset = SECTION_TITLE.height;
    const lightSection = createModeSection(page, "LinkButton", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    const darkSection = createModeSection(page, "LinkButton", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + headerRowHeight + contentYOffset;
    await createColumnHeaders(
      columnHeaders.map(function(h) {
        return { x: h.x + SECTION_PADDING, text: h.text };
      }),
      SECTION_PADDING + contentYOffset,
      lightSection.frame
    );
    for (let li = 0; li < rowLabels.length; li++) {
      const label = rowLabels[li];
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.lg
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (let i = 0; i < components.length; i++) {
      const comp = components[i];
      const instance = comp.createInstance();
      instance.x = comp.x + SECTION_PADDING + labelColumnWidth;
      instance.y = comp.y + SECTION_PADDING + headerRowHeight + contentYOffset;
      darkSection.frame.appendChild(instance);
    }
    await createColumnHeaders(
      columnHeaders.map(function(h) {
        return { x: h.x + SECTION_PADDING, text: h.text };
      }),
      SECTION_PADDING + contentYOffset,
      darkSection.frame
    );
    for (let di = 0; di < rowLabels.length; di++) {
      const darkLabel = rowLabels[di];
      const darkLabelNode = await createRowLabel(
        darkLabel.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + darkLabel.y + GRID_LAYOUT.labelVerticalOffset.lg
      );
      darkSection.frame.appendChild(darkLabelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2 + contentYOffset;
    lightSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    darkSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    const totalComponents = variants.length * sizes.length * hasIconOptions.length;
    logComplete(
      "\u2705 Generated LinkButton ComponentSet with " + totalComponents + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }
  var LINK_BUTTON_VARIANTS_EXPORT = variantProp7.values;
  var LINK_BUTTON_SIZES_EXPORT = sizeProp7.values;

  // src/generators/menubar.ts
  var menuBarStyling = component_registry_default.components.MenuBar.styling;
  var FALLBACK_MENUBAR_CONFIG = {
    // COMPONENT-SPECIFIC: Height derived from icon size (18px) + vertical padding
    // The React component uses h-full on buttons which inherit from parent
    // 32px = 18px icon + 7px padding top + 7px padding bottom (approximate)
    // This is intentionally hardcoded as the React component height is content-driven
    height: 32,
    // COMPONENT-SPECIFIC: Button width derived from w-11 (44px) but adjusted for visual balance
    // The React component uses w-11 = 44px, but Figma rendering looks better at 36px
    buttonWidth: 36,
    /** Icon size inside buttons (size-4.5 = 18px) - from shared.ts */
    iconSize: FALLBACK_VALUES.iconSize.medium,
    /** Border radius for the container (rounded-lg = 8px) - from shared.ts */
    borderRadius: BORDER_RADIUS.lg,
    /** Border radius for individual buttons (rounded-md = 6px) - from shared.ts */
    buttonBorderRadius: BORDER_RADIUS.md
  };
  function getConfigFromRegistry2() {
    if (!(menuBarStyling == null ? void 0 : menuBarStyling.container) || !(menuBarStyling == null ? void 0 : menuBarStyling.button)) {
      return FALLBACK_MENUBAR_CONFIG;
    }
    return {
      height: menuBarStyling.container.height || FALLBACK_MENUBAR_CONFIG.height,
      buttonWidth: menuBarStyling.button.width || FALLBACK_MENUBAR_CONFIG.buttonWidth,
      iconSize: menuBarStyling.button.iconSize || FALLBACK_MENUBAR_CONFIG.iconSize,
      borderRadius: menuBarStyling.container.borderRadius || FALLBACK_MENUBAR_CONFIG.borderRadius,
      buttonBorderRadius: menuBarStyling.button.borderRadius || FALLBACK_MENUBAR_CONFIG.buttonBorderRadius
    };
  }
  var MENUBAR_CONFIG = getConfigFromRegistry2();
  var DEFAULT_OPTIONS = [
    { icon: "ph-house", tooltip: "Home", id: "home" },
    { icon: "ph-magnifying-glass", tooltip: "Search", id: "search" },
    { icon: "ph-bell", tooltip: "Notifications", id: "notifications" },
    { icon: "ph-gear", tooltip: "Settings", id: "settings" }
  ];
  function createMenuOption(iconId, isActive) {
    const button = figma.createFrame();
    button.name = isActive ? "Option (active)" : "Option";
    button.resize(MENUBAR_CONFIG.buttonWidth, MENUBAR_CONFIG.height);
    button.layoutMode = "HORIZONTAL";
    button.primaryAxisAlignItems = "CENTER";
    button.counterAxisAlignItems = "CENTER";
    button.primaryAxisSizingMode = "FIXED";
    button.counterAxisSizingMode = "FIXED";
    button.paddingTop = 0;
    button.paddingBottom = 0;
    button.paddingLeft = 0;
    button.paddingRight = 0;
    button.cornerRadius = MENUBAR_CONFIG.buttonBorderRadius;
    if (isActive) {
      const surfaceVar = getVariableByName(VAR_NAMES.color.base);
      if (surfaceVar) {
        bindFillToVariable(button, surfaceVar.id);
      }
    } else {
      const colorVar = getVariableByName(VAR_NAMES.color.fill);
      if (colorVar) {
        bindFillToVariable(button, colorVar.id);
      }
    }
    const icon = createIconInstance(iconId, MENUBAR_CONFIG.iconSize);
    if (icon) {
      icon.name = "Icon";
      bindIconColor(icon, "fill-kumo-contrast");
      button.appendChild(icon);
    }
    return button;
  }
  async function createMenuBarComponent(activeIndex) {
    const component = figma.createComponent();
    if (activeIndex >= 0 && activeIndex < DEFAULT_OPTIONS.length) {
      component.name = "active=" + DEFAULT_OPTIONS[activeIndex].id;
    } else {
      component.name = "active=none";
    }
    component.description = 'MenuBar navigation component with icon buttons. Active button shows elevated background. Note: This is the fit-content version; React component uses className="w-fit" for this behavior.';
    component.layoutMode = "HORIZONTAL";
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "FIXED";
    component.resize(100, MENUBAR_CONFIG.height);
    component.itemSpacing = 0;
    component.paddingLeft = 1;
    component.paddingRight = 0;
    component.paddingTop = 0;
    component.paddingBottom = 0;
    component.cornerRadius = MENUBAR_CONFIG.borderRadius;
    const borderVar = getVariableByName(VAR_NAMES.color.fill);
    if (borderVar) {
      bindStrokeToVariable(component, borderVar.id, 1);
    }
    const bgVar = getVariableByName(VAR_NAMES.color.fill);
    if (bgVar) {
      bindFillToVariable(component, bgVar.id);
    }
    component.effects = [
      {
        type: "DROP_SHADOW",
        color: { r: 0, g: 0, b: 0, a: SHADOWS.xs.opacity },
        offset: { x: SHADOWS.xs.offsetX, y: SHADOWS.xs.offsetY },
        radius: SHADOWS.xs.blur,
        spread: SHADOWS.xs.spread,
        visible: true,
        blendMode: "NORMAL"
      }
    ];
    for (let i = 0; i < DEFAULT_OPTIONS.length; i++) {
      const option = DEFAULT_OPTIONS[i];
      const isActive = i === activeIndex;
      const button = createMenuOption(option.icon, isActive);
      button.name = option.id;
      component.appendChild(button);
    }
    return component;
  }
  async function generateMenuBarComponents(page, startY) {
    if (startY === void 0) startY = 100;
    console.log("MenuBar: Starting generation at Y=" + startY);
    try {
      figma.currentPage = page;
      const components = [];
      const rowLabels = [];
      const labelColumnWidth = GRID_LAYOUT.labelColumnWidth.standard;
      const rowGap = GRID_LAYOUT.rowGap.compact;
      let currentY = 0;
      for (let i = 0; i < DEFAULT_OPTIONS.length; i++) {
        const option = DEFAULT_OPTIONS[i];
        console.log("MenuBar: Creating active=" + option.id);
        const component = await createMenuBarComponent(i);
        component.x = labelColumnWidth;
        component.y = currentY;
        rowLabels.push({ y: currentY, text: "active=" + option.id });
        components.push(component);
        currentY += MENUBAR_CONFIG.height + rowGap;
      }
      console.log("MenuBar: Combining as variants...");
      const componentSet = figma.combineAsVariants(components, page);
      componentSet.name = "MenuBar";
      componentSet.description = 'MenuBar - Horizontal icon navigation bar. Shows active state with elevated button background. Icons: Home, Search, Notifications, Settings. Note: Figma version uses fit-content width; React equivalent is className="w-fit".';
      componentSet.layoutMode = "NONE";
      const contentWidth = componentSet.width + labelColumnWidth;
      const contentHeight = componentSet.height;
      const contentYOffset = SECTION_TITLE.height;
      const lightSection = createModeSection(page, "MenuBar", "light");
      lightSection.frame.resize(
        contentWidth + SECTION_PADDING * 2,
        contentHeight + SECTION_PADDING * 2 + contentYOffset
      );
      const darkSection = createModeSection(page, "MenuBar", "dark");
      darkSection.frame.resize(
        contentWidth + SECTION_PADDING * 2,
        contentHeight + SECTION_PADDING * 2 + contentYOffset
      );
      lightSection.frame.appendChild(componentSet);
      componentSet.x = SECTION_PADDING + labelColumnWidth;
      componentSet.y = SECTION_PADDING + contentYOffset;
      for (let li = 0; li < rowLabels.length; li++) {
        const label = rowLabels[li];
        const labelNode = await createRowLabel(
          label.text,
          SECTION_PADDING,
          SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.lg
          // Center vertically with menubar
        );
        lightSection.frame.appendChild(labelNode);
      }
      for (let k = 0; k < components.length; k++) {
        const origComp = components[k];
        const instance = origComp.createInstance();
        instance.x = SECTION_PADDING + labelColumnWidth;
        instance.y = origComp.y + SECTION_PADDING + contentYOffset;
        darkSection.frame.appendChild(instance);
      }
      for (let di = 0; di < rowLabels.length; di++) {
        const darkLabel = rowLabels[di];
        const darkLabelNode = await createRowLabel(
          darkLabel.text,
          SECTION_PADDING,
          SECTION_PADDING + contentYOffset + darkLabel.y + GRID_LAYOUT.labelVerticalOffset.lg
        );
        darkSection.frame.appendChild(darkLabelNode);
      }
      const totalWidth = contentWidth + SECTION_PADDING * 2;
      const totalHeight = contentHeight + SECTION_PADDING * 2 + contentYOffset;
      lightSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
      darkSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
      lightSection.frame.x = SECTION_LAYOUT.startX;
      lightSection.frame.y = startY;
      darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
      darkSection.frame.y = startY;
      console.log(
        "Generated MenuBar ComponentSet with " + DEFAULT_OPTIONS.length + " variants (light + dark)"
      );
      return startY + totalHeight + SECTION_GAP;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      const errorStack = error instanceof Error ? error.stack : "";
      console.error("MenuBar generation failed: " + errorMessage);
      console.error("Stack: " + errorStack);
      throw error;
    }
  }

  // src/generators/meter.ts
  var meterComponent = component_registry_default.components.Meter;
  var meterProps = meterComponent.props;
  var meterColors = meterComponent.colors;
  var METER_WIDTH = 240;
  var METER_TRACK_HEIGHT = theme_data_default.tailwind.spacing.scale["2"];
  var METER_GAP = theme_data_default.tailwind.spacing.scale["2"];
  var FILL_LEVELS = [0, 25, 50, 75, 100];
  function getMeterTypographyConfig() {
    return {
      label: {
        fontSize: FONT_SIZE.xs,
        // 12px from theme-kumo.css (text-xs)
        fontWeight: FALLBACK_VALUES.fontWeight.normal,
        // 400
        colorToken: VAR_NAMES.text.label,
        source: "text-xs text-kumo-strong"
      },
      value: {
        fontSize: FONT_SIZE.sm,
        // 13px from theme-kumo.css (text-sm, NOT 14px!)
        fontWeight: FALLBACK_VALUES.fontWeight.medium,
        // 500 (font-medium)
        colorToken: VAR_NAMES.text.surface,
        source: "text-sm font-medium text-kumo-default tabular-nums"
      }
    };
  }
  async function createMeterComponent(label, fillPercentage) {
    const typography = getMeterTypographyConfig();
    const component = figma.createComponent();
    component.name = "fill=" + fillPercentage;
    component.description = "Meter at " + fillPercentage + "% fill";
    component.layoutMode = "VERTICAL";
    component.primaryAxisAlignItems = "MIN";
    component.counterAxisAlignItems = "MIN";
    component.itemSpacing = METER_GAP;
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "AUTO";
    const headerRow = figma.createFrame();
    headerRow.name = "Header";
    headerRow.layoutMode = "HORIZONTAL";
    headerRow.primaryAxisAlignItems = "SPACE_BETWEEN";
    headerRow.counterAxisAlignItems = "CENTER";
    headerRow.primaryAxisSizingMode = "FIXED";
    headerRow.counterAxisSizingMode = "AUTO";
    headerRow.resize(METER_WIDTH, 20);
    headerRow.fills = [];
    const labelText = await createTextNode(
      label,
      typography.label.fontSize,
      typography.label.fontWeight
    );
    labelText.name = "Label";
    const labelVar = getVariableByName(typography.label.colorToken);
    if (labelVar) {
      bindTextColorToVariable(labelText, labelVar.id);
    }
    const valueText = await createTextNode(
      fillPercentage + "%",
      typography.value.fontSize,
      typography.value.fontWeight
    );
    valueText.name = "Value";
    const surfaceTextVar = getVariableByName(typography.value.colorToken);
    if (surfaceTextVar) {
      bindTextColorToVariable(valueText, surfaceTextVar.id);
    }
    headerRow.appendChild(labelText);
    headerRow.appendChild(valueText);
    const track = figma.createFrame();
    track.name = "Track";
    track.layoutMode = "NONE";
    track.resize(METER_WIDTH, METER_TRACK_HEIGHT);
    track.cornerRadius = BORDER_RADIUS.full;
    const bgColorVar = getVariableByName(VAR_NAMES.color.fill);
    if (bgColorVar) {
      bindFillToVariable(track, bgColorVar.id);
    } else {
      track.fills = [
        {
          type: "SOLID",
          color: COLORS.skeletonGray
        }
      ];
    }
    const indicator = figma.createFrame();
    indicator.name = "Indicator";
    indicator.layoutMode = "NONE";
    const indicatorWidth = METER_WIDTH * fillPercentage / 100;
    indicator.resize(indicatorWidth, METER_TRACK_HEIGHT);
    indicator.cornerRadius = BORDER_RADIUS.full;
    const primaryVar = getVariableByName(VAR_NAMES.color.brand);
    if (primaryVar) {
      bindFillToVariable(indicator, primaryVar.id);
    } else {
      indicator.fills = [
        {
          type: "SOLID",
          color: COLORS.fallbackPrimary
        }
      ];
    }
    indicator.x = 0;
    indicator.y = 0;
    track.appendChild(indicator);
    component.appendChild(headerRow);
    component.appendChild(track);
    return component;
  }
  async function generateMeterComponents(startY) {
    if (startY === void 0) startY = 100;
    const fillLevels = FILL_LEVELS;
    const components = [];
    const rowLabels = [];
    const rowGap = GRID_LAYOUT.rowGap.medium;
    const labelColumnWidth = GRID_LAYOUT.labelColumnWidth.medium;
    let currentY = 0;
    for (let i = 0; i < fillLevels.length; i++) {
      const fillLevel = fillLevels[i];
      const component = await createMeterComponent("Progress", fillLevel);
      rowLabels.push({ y: currentY, text: "fill=" + fillLevel });
      component.x = labelColumnWidth;
      component.y = currentY;
      currentY += component.height + rowGap;
      components.push(component);
    }
    const componentSet = figma.combineAsVariants(components, figma.currentPage);
    componentSet.name = "Meter";
    componentSet.description = "Meter component showing progress at different fill levels";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height;
    const contentYOffset = SECTION_TITLE.height;
    const lightSection = createModeSection(figma.currentPage, "Meter", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    const darkSection = createModeSection(figma.currentPage, "Meter", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + contentYOffset;
    for (let j = 0; j < rowLabels.length; j++) {
      const label = rowLabels[j];
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.md
        // vertically center with meter
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (let k = 0; k < components.length; k++) {
      const component = components[k];
      const instance = component.createInstance();
      instance.x = component.x + SECTION_PADDING + labelColumnWidth;
      instance.y = component.y + SECTION_PADDING + contentYOffset;
      darkSection.frame.appendChild(instance);
    }
    for (let m = 0; m < rowLabels.length; m++) {
      const label = rowLabels[m];
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + GRID_LAYOUT.labelVerticalOffset.md
      );
      darkSection.frame.appendChild(labelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2 + contentYOffset;
    lightSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    darkSection.section.resizeWithoutConstraints(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logComplete(
      "\u2705 Generated Meter ComponentSet with " + fillLevels.length + " fill levels (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }

  // src/generators/pagination.ts
  var paginationComponent = component_registry_default.components.Pagination;
  var paginationProps = paginationComponent.props;
  var paginationColors = paginationComponent.colors;
  var paginationStyling = component_registry_default.components.Pagination.styling;
  var FALLBACK_LAYOUT = {
    height: FALLBACK_VALUES.height.base,
    // h-9 = 36px
    buttonSize: FALLBACK_VALUES.height.base,
    // h-9 = 36px
    inputWidth: 50,
    // FIGMA-SPECIFIC: Page number input width for Figma display
    iconSize: FALLBACK_VALUES.iconSize.sm,
    // size-4 = 16px
    gap: theme_data_default.tailwind.spacing.scale["2"],
    // gap-2 = 8px
    borderRadius: theme_data_default.tailwind.borderRadius.lg
    // rounded-lg = 8px
  };
  function getLayoutFromRegistry() {
    if (!(paginationStyling == null ? void 0 : paginationStyling.layout)) {
      return FALLBACK_LAYOUT;
    }
    return paginationStyling.layout;
  }
  var LAYOUT = getLayoutFromRegistry();
  var PAGINATION_HEIGHT = LAYOUT.height;
  var BUTTON_SIZE = LAYOUT.buttonSize;
  var INPUT_WIDTH = LAYOUT.inputWidth;
  var ICON_SIZE = LAYOUT.iconSize;
  var GAP = 0;
  var BORDER_RADIUS2 = LAYOUT.borderRadius;
  async function createNavButton(iconId, ariaLabel, position, disabled) {
    const button = figma.createFrame();
    button.name = ariaLabel;
    button.layoutMode = "HORIZONTAL";
    button.primaryAxisAlignItems = "CENTER";
    button.counterAxisAlignItems = "CENTER";
    button.primaryAxisSizingMode = "FIXED";
    button.counterAxisSizingMode = "FIXED";
    button.resize(BUTTON_SIZE, BUTTON_SIZE);
    if (position === "first") {
      button.topLeftRadius = BORDER_RADIUS2;
      button.bottomLeftRadius = BORDER_RADIUS2;
      button.topRightRadius = 0;
      button.bottomRightRadius = 0;
    } else if (position === "last") {
      button.topLeftRadius = 0;
      button.bottomLeftRadius = 0;
      button.topRightRadius = BORDER_RADIUS2;
      button.bottomRightRadius = BORDER_RADIUS2;
    } else if (position === "single") {
      button.cornerRadius = BORDER_RADIUS2;
    } else {
      button.cornerRadius = 0;
    }
    const bgVar = getVariableByName(VAR_NAMES.color.control);
    if (bgVar) {
      bindFillToVariable(button, bgVar.id);
    }
    const borderVar = getVariableByName(VAR_NAMES.color.line);
    if (borderVar) {
      bindStrokeToVariable(button, borderVar.id, 1);
    }
    const icon = createIconInstance(iconId, ICON_SIZE);
    if (icon) {
      const iconColorVar = disabled ? VAR_NAMES.text.inactive : VAR_NAMES.text.default;
      bindIconColor(icon, iconColorVar);
      button.appendChild(icon);
    }
    return button;
  }
  async function createPageInput(pageNumber) {
    const input = figma.createFrame();
    input.name = "Page Input";
    input.layoutMode = "HORIZONTAL";
    input.primaryAxisAlignItems = "CENTER";
    input.counterAxisAlignItems = "CENTER";
    input.primaryAxisSizingMode = "FIXED";
    input.counterAxisSizingMode = "FIXED";
    input.resize(INPUT_WIDTH, BUTTON_SIZE);
    input.cornerRadius = 0;
    const bgVar = getVariableByName(VAR_NAMES.color.control);
    if (bgVar) {
      bindFillToVariable(input, bgVar.id);
    }
    const borderVar = getVariableByName(VAR_NAMES.color.line);
    if (borderVar) {
      bindStrokeToVariable(input, borderVar.id, 1);
    }
    const text = await createTextNode(
      pageNumber,
      FONT_SIZE.xs + 2,
      FALLBACK_VALUES.fontWeight.normal
    );
    text.name = "Page Number";
    text.textAlignHorizontal = "CENTER";
    const textColorVar = getVariableByName(VAR_NAMES.text.default);
    if (textColorVar) {
      bindTextColorToVariable(text, textColorVar.id);
    }
    input.appendChild(text);
    return input;
  }
  async function createShowingText(lower, upper, total) {
    const text = await createTextNode(
      "Showing " + lower + "-" + upper + " of " + total,
      FONT_SIZE.xs + 2,
      // 14px
      FALLBACK_VALUES.fontWeight.normal
    );
    text.name = "Showing Text";
    const labelVar = getVariableByName(VAR_NAMES.text.strong);
    if (labelVar) {
      bindTextColorToVariable(text, labelVar.id);
    }
    return text;
  }
  async function createInputGroup(currentPage, maxPage) {
    const group = figma.createFrame();
    group.name = "InputGroup";
    group.layoutMode = "HORIZONTAL";
    group.primaryAxisAlignItems = "MIN";
    group.counterAxisAlignItems = "CENTER";
    group.primaryAxisSizingMode = "AUTO";
    group.counterAxisSizingMode = "AUTO";
    group.itemSpacing = GAP;
    group.fills = [];
    const isFirstPage = currentPage <= 1;
    const isLastPage = currentPage >= maxPage;
    const firstBtn = await createNavButton(
      "ph-caret-double-left",
      "First page",
      "first",
      isFirstPage
    );
    group.appendChild(firstBtn);
    const prevBtn = await createNavButton(
      "ph-caret-left",
      "Previous page",
      "middle",
      isFirstPage
    );
    group.appendChild(prevBtn);
    const pageInput = await createPageInput(String(currentPage));
    group.appendChild(pageInput);
    const nextBtn = await createNavButton(
      "ph-caret-right",
      "Next page",
      "middle",
      isLastPage
    );
    group.appendChild(nextBtn);
    const lastBtn = await createNavButton(
      "ph-caret-double-right",
      "Last page",
      "last",
      isLastPage
    );
    group.appendChild(lastBtn);
    return group;
  }
  async function createPaginationComponent(page, perPage, totalCount, variantLabel) {
    const component = figma.createComponent();
    component.name = variantLabel;
    component.description = "Pagination at page " + page;
    component.layoutMode = "HORIZONTAL";
    component.primaryAxisAlignItems = "SPACE_BETWEEN";
    component.counterAxisAlignItems = "CENTER";
    component.primaryAxisSizingMode = "FIXED";
    component.counterAxisSizingMode = "AUTO";
    component.itemSpacing = SPACING.base;
    component.resize(400, PAGINATION_HEIGHT);
    component.fills = [];
    const lower = page * perPage - perPage + 1;
    const upper = Math.min(page * perPage, totalCount);
    const maxPage = Math.ceil(totalCount / perPage);
    const showingText = await createShowingText(lower, upper, totalCount);
    component.appendChild(showingText);
    const inputGroup = await createInputGroup(page, maxPage);
    component.appendChild(inputGroup);
    return component;
  }
  async function generatePaginationComponents(startY) {
    if (startY === void 0) startY = 100;
    const pageStates = [
      { page: 1, label: "state=first" },
      // First page (prev disabled)
      { page: 5, label: "state=middle" },
      // Middle page (all enabled)
      { page: 10, label: "state=last" }
      // Last page (next disabled)
    ];
    const perPage = 10;
    const totalCount = 100;
    const components = [];
    const rowLabels = [];
    const rowGap = GRID_LAYOUT.rowGap.standard;
    const labelColumnWidth = GRID_LAYOUT.labelColumnWidth.medium;
    let currentY = 0;
    for (let i = 0; i < pageStates.length; i++) {
      const state = pageStates[i];
      const component = await createPaginationComponent(
        state.page,
        perPage,
        totalCount,
        state.label
      );
      rowLabels.push({ y: currentY, text: state.label });
      component.x = labelColumnWidth;
      component.y = currentY;
      currentY += component.height + rowGap;
      components.push(component);
    }
    const componentSet = figma.combineAsVariants(components, figma.currentPage);
    componentSet.name = "Pagination";
    componentSet.description = "Pagination component showing page navigation at different states";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height;
    const contentYOffset = SECTION_TITLE.height;
    const lightSection = createModeSection(
      figma.currentPage,
      "Pagination",
      "light"
    );
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    const darkSection = createModeSection(
      figma.currentPage,
      "Pagination",
      "dark"
    );
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2 + contentYOffset
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + contentYOffset;
    for (let j = 0; j < rowLabels.length; j++) {
      const label = rowLabels[j];
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + label.y + 10
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (let k = 0; k < components.length; k++) {
      const comp = components[k];
      const instance = comp.createInstance();
      instance.x = comp.x + SECTION_PADDING + labelColumnWidth;
      instance.y = comp.y + SECTION_PADDING + contentYOffset;
      darkSection.frame.appendChild(instance);
    }
    for (let l = 0; l < rowLabels.length; l++) {
      const darkLabel = rowLabels[l];
      const darkLabelNode = await createRowLabel(
        darkLabel.text,
        SECTION_PADDING,
        SECTION_PADDING + contentYOffset + darkLabel.y + 10
      );
      darkSection.frame.appendChild(darkLabelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2 + contentYOffset;
    lightSection.frame.resize(totalWidth, totalHeight);
    darkSection.frame.resize(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logComplete(
      "\u2705 Generated Pagination ComponentSet with " + pageStates.length + " states (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }

  // src/generators/radio.ts
  var _radioComponent = component_registry_default.components;
  var _hasRadio = "Radio" in _radioComponent;
  var RADIO_VARIANTS = {
    values: ["default", "error"],
    classes: {
      default: "ring-kumo-line",
      error: "ring-destructive"
    },
    descriptions: {
      default: "Default radio appearance",
      error: "Error state for validation failures"
    },
    default: "default"
  };
  var RADIO_SIZE = theme_data_default.tailwind.spacing.scale["4"];
  var RADIO_DOT_SIZE = theme_data_default.tailwind.spacing.scale["2"];
  var RADIO_LABEL_GAP = SPACING.base;
  function getRadioBgVariable(checked) {
    return checked ? VAR_NAMES.color.contrast : VAR_NAMES.color.base;
  }
  function getRadioRingVariable(variant) {
    return variant === "error" ? VAR_NAMES.color.danger : VAR_NAMES.color.line;
  }
  function getRadioConfig(checked, variant, disabled) {
    return {
      checked,
      variant,
      disabled,
      size: RADIO_SIZE,
      dotSize: RADIO_DOT_SIZE,
      bgVariable: getRadioBgVariable(checked),
      ringVariable: getRadioRingVariable(variant),
      opacity: disabled ? OPACITY.disabled : 1
    };
  }
  function createRadioIndicator(checked, variant, _disabled) {
    const config = getRadioConfig(checked, variant, _disabled);
    const indicator = figma.createFrame();
    indicator.name = "Radio Indicator";
    indicator.resize(config.size, config.size);
    indicator.layoutMode = "HORIZONTAL";
    indicator.primaryAxisAlignItems = "CENTER";
    indicator.counterAxisAlignItems = "CENTER";
    indicator.primaryAxisSizingMode = "FIXED";
    indicator.counterAxisSizingMode = "FIXED";
    indicator.cornerRadius = BORDER_RADIUS.full;
    const bgVar = getVariableByName(config.bgVariable);
    if (bgVar) {
      bindFillToVariable(indicator, bgVar.id);
    }
    const ringVar = getVariableByName(config.ringVariable);
    if (ringVar) {
      bindStrokeToVariable(indicator, ringVar.id, 1);
    }
    if (checked) {
      const dot = figma.createEllipse();
      dot.name = "Inner Dot";
      dot.resize(config.dotSize, config.dotSize);
      const dotBgVar = getVariableByName(VAR_NAMES.color.base);
      if (dotBgVar) {
        bindFillToVariable(dot, dotBgVar.id);
      }
      indicator.appendChild(dot);
    }
    return indicator;
  }
  async function createRadioComponent(checked, variant, disabled, labelText) {
    const config = getRadioConfig(checked, variant, disabled);
    const component = figma.createComponent();
    component.name = "checked=" + checked + ", variant=" + variant + ", disabled=" + disabled;
    const variantDesc = RADIO_VARIANTS.descriptions[variant] || "";
    component.description = variantDesc;
    component.layoutMode = "HORIZONTAL";
    component.primaryAxisAlignItems = "MIN";
    component.counterAxisAlignItems = "CENTER";
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "AUTO";
    component.itemSpacing = RADIO_LABEL_GAP;
    component.fills = [];
    const radioIndicator = createRadioIndicator(checked, variant, disabled);
    component.appendChild(radioIndicator);
    const label = await createTextNode(
      labelText,
      FONT_SIZE.base,
      FALLBACK_VALUES.fontWeight.medium
    );
    const textVar = getVariableByName(VAR_NAMES.text.default);
    if (textVar) {
      bindTextColorToVariable(label, textVar.id);
    }
    component.appendChild(label);
    if (disabled) {
      component.opacity = config.opacity;
    }
    return component;
  }
  function getRadioLabel() {
    return "Label";
  }
  async function createRadioItem(checked, disabled, controlPosition, labelText) {
    const item = figma.createFrame();
    item.name = "Radio.Item";
    item.layoutMode = "HORIZONTAL";
    item.primaryAxisAlignItems = "MIN";
    item.counterAxisAlignItems = "CENTER";
    item.primaryAxisSizingMode = "AUTO";
    item.counterAxisSizingMode = "AUTO";
    item.itemSpacing = RADIO_LABEL_GAP;
    item.fills = [];
    const radioIndicator = createRadioIndicator(checked, "default", disabled);
    const label = await createTextNode(
      labelText,
      FONT_SIZE.base,
      FALLBACK_VALUES.fontWeight.medium
    );
    const textVar = getVariableByName(VAR_NAMES.text.default);
    if (textVar) {
      bindTextColorToVariable(label, textVar.id);
    }
    if (controlPosition === "start") {
      item.appendChild(radioIndicator);
      item.appendChild(label);
    } else {
      item.appendChild(label);
      item.appendChild(radioIndicator);
    }
    if (disabled) {
      item.opacity = OPACITY.disabled;
    }
    return item;
  }
  async function createRadioGroupComponent(orientation, hasDescription, hasError, controlPosition) {
    const component = figma.createComponent();
    component.name = "orientation=" + orientation + ", hasDescription=" + hasDescription + ", hasError=" + hasError + ", controlPosition=" + controlPosition;
    component.description = "Radio group with fieldset and legend. " + (orientation === "horizontal" ? "Horizontal layout. " : "Vertical layout. ") + (hasDescription ? "Includes description text. " : "") + (hasError ? "Shows error message. " : "") + (controlPosition === "start" ? "Radios appear before labels." : "Labels appear before radios.");
    component.layoutMode = "VERTICAL";
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "AUTO";
    component.itemSpacing = theme_data_default.tailwind.spacing.scale["4"];
    component.paddingLeft = theme_data_default.tailwind.spacing.scale["4"];
    component.paddingRight = theme_data_default.tailwind.spacing.scale["4"];
    component.paddingTop = theme_data_default.tailwind.spacing.scale["4"];
    component.paddingBottom = theme_data_default.tailwind.spacing.scale["4"];
    component.cornerRadius = BORDER_RADIUS.lg;
    const borderVar = getVariableByName(VAR_NAMES.color.line);
    if (borderVar) {
      component.strokes = [
        figma.variables.setBoundVariableForPaint(
          { type: "SOLID", color: { r: 0, g: 0, b: 0 } },
          "color",
          borderVar
        )
      ];
      component.strokeWeight = 1;
    }
    component.fills = [];
    const legend = await createTextNode(
      "Notification preference",
      FONT_SIZE.lg,
      FALLBACK_VALUES.fontWeight.medium
    );
    const textVar = getVariableByName(VAR_NAMES.text.default);
    if (textVar) {
      bindTextColorToVariable(legend, textVar.id);
    }
    component.appendChild(legend);
    const itemsContainer = figma.createFrame();
    itemsContainer.name = "Items";
    itemsContainer.layoutMode = orientation === "vertical" ? "VERTICAL" : "HORIZONTAL";
    itemsContainer.primaryAxisSizingMode = "AUTO";
    itemsContainer.counterAxisSizingMode = "AUTO";
    itemsContainer.itemSpacing = SPACING.base;
    itemsContainer.fills = [];
    if (orientation === "horizontal") {
      itemsContainer.layoutWrap = "WRAP";
    }
    const item1 = await createRadioItem(true, false, controlPosition, "Email");
    const item2 = await createRadioItem(false, false, controlPosition, "SMS");
    const item3 = await createRadioItem(false, false, controlPosition, "Push");
    itemsContainer.appendChild(item1);
    itemsContainer.appendChild(item2);
    itemsContainer.appendChild(item3);
    component.appendChild(itemsContainer);
    if (hasError) {
      const errorText = await createTextNode(
        "Please select a notification method",
        FONT_SIZE.xs,
        FALLBACK_VALUES.fontWeight.normal
      );
      const errorVar = getVariableByName(VAR_NAMES.text.danger);
      if (errorVar) {
        bindTextColorToVariable(errorText, errorVar.id);
      }
      component.appendChild(errorText);
    }
    if (hasDescription) {
      const descText = await createTextNode(
        "Choose how you want to be notified",
        FONT_SIZE.xs,
        FALLBACK_VALUES.fontWeight.normal
      );
      const mutedVar = getVariableByName(VAR_NAMES.text.subtle);
      if (mutedVar) {
        bindTextColorToVariable(descText, mutedVar.id);
      }
      component.appendChild(descText);
    }
    return component;
  }
  async function generateRadioComponents(page, startY = 100) {
    figma.currentPage = page;
    const variants = RADIO_VARIANTS.values;
    const components = [];
    const rowLabels = [];
    const componentGap = 24;
    const rowGap = GRID_LAYOUT.rowGap.standard;
    const headerRowHeight = GRID_LAYOUT.headerRowHeight;
    const labelColumnWidth = GRID_LAYOUT.labelColumnWidth.wide;
    const columnHeaderTexts = ["checked=false", "checked=true"];
    const columnXPositions = [];
    let currentY = headerRowHeight;
    for (let vi = 0; vi < variants.length; vi++) {
      const variant = variants[vi];
      rowLabels.push({ y: currentY, text: "variant=" + variant });
      let currentX = labelColumnWidth;
      const checkedStates = [false, true];
      for (let ci = 0; ci < checkedStates.length; ci++) {
        const checked = checkedStates[ci];
        const component = await createRadioComponent(
          checked,
          variant,
          false,
          getRadioLabel()
        );
        component.x = currentX;
        component.y = currentY;
        if (vi === 0) {
          columnXPositions.push(currentX);
        }
        currentX += component.width + componentGap;
        components.push(component);
      }
      currentY += rowGap;
      rowLabels.push({
        y: currentY,
        text: "variant=" + variant + ", disabled=true"
      });
      currentX = labelColumnWidth;
      for (let cdi = 0; cdi < checkedStates.length; cdi++) {
        const checkedD = checkedStates[cdi];
        const componentD = await createRadioComponent(
          checkedD,
          variant,
          true,
          getRadioLabel()
        );
        componentD.x = currentX;
        componentD.y = currentY;
        currentX += componentD.width + componentGap;
        components.push(componentD);
      }
      currentY += rowGap;
    }
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "Radio";
    componentSet.description = "Radio component with checked (false/true), variant (default/error), and disabled properties. Includes label text.";
    componentSet.layoutMode = "NONE";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height + headerRowHeight;
    const lightSection = createModeSection(page, "Radio", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2
    );
    const darkSection = createModeSection(page, "Radio", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + headerRowHeight;
    const columnHeaders = [];
    for (let i = 0; i < columnXPositions.length; i++) {
      columnHeaders.push({
        x: columnXPositions[i] + SECTION_PADDING,
        text: columnHeaderTexts[i]
      });
    }
    await createColumnHeaders(columnHeaders, SECTION_PADDING, lightSection.frame);
    for (let li = 0; li < rowLabels.length; li++) {
      const labelData = rowLabels[li];
      const labelNode = await createRowLabel(
        labelData.text,
        SECTION_PADDING,
        SECTION_PADDING + labelData.y + GRID_LAYOUT.labelVerticalOffset.sm
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (let ci = 0; ci < components.length; ci++) {
      const comp = components[ci];
      const instance = comp.createInstance();
      instance.x = comp.x + SECTION_PADDING + labelColumnWidth;
      instance.y = comp.y + SECTION_PADDING + headerRowHeight;
      darkSection.frame.appendChild(instance);
    }
    await createColumnHeaders(columnHeaders, SECTION_PADDING, darkSection.frame);
    for (let dli = 0; dli < rowLabels.length; dli++) {
      const darkLabelData = rowLabels[dli];
      const darkLabelNode = await createRowLabel(
        darkLabelData.text,
        SECTION_PADDING,
        SECTION_PADDING + darkLabelData.y + GRID_LAYOUT.labelVerticalOffset.sm
      );
      darkSection.frame.appendChild(darkLabelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2;
    lightSection.frame.resize(totalWidth, totalHeight);
    darkSection.frame.resize(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logInfo(
      "\u2705 Generated Radio ComponentSet with " + components.length + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }
  async function generateRadioGroupComponents(page, startY = 100) {
    logInfo("Radio.Group: Starting generation at Y=" + startY);
    figma.currentPage = page;
    const components = [];
    const orientationValues = [
      "vertical",
      "horizontal"
    ];
    const hasDescriptionValues = [false, true];
    const hasErrorValues = [false, true];
    const controlPositionValues = ["start", "end"];
    for (let o = 0; o < orientationValues.length; o++) {
      for (let d = 0; d < hasDescriptionValues.length; d++) {
        for (let e = 0; e < hasErrorValues.length; e++) {
          for (let c = 0; c < controlPositionValues.length; c++) {
            const component = await createRadioGroupComponent(
              orientationValues[o],
              hasDescriptionValues[d],
              hasErrorValues[e],
              controlPositionValues[c]
            );
            components.push(component);
          }
        }
      }
    }
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "Radio.Group";
    componentSet.description = "Radio group with fieldset, legend, optional description and error message. Properties: orientation, hasDescription, hasError, controlPosition.";
    componentSet.layoutMode = "HORIZONTAL";
    componentSet.layoutWrap = "WRAP";
    componentSet.itemSpacing = 24;
    componentSet.counterAxisSpacing = 24;
    componentSet.primaryAxisSizingMode = "AUTO";
    componentSet.counterAxisSizingMode = "AUTO";
    const lightSection = createModeSection(page, "Radio.Group", "light");
    const darkSection = createModeSection(page, "Radio.Group", "dark");
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING;
    componentSet.y = SECTION_PADDING;
    for (let i = 0; i < components.length; i++) {
      const comp = components[i];
      const instance = comp.createInstance();
      instance.x = comp.x + SECTION_PADDING;
      instance.y = comp.y + SECTION_PADDING;
      darkSection.frame.appendChild(instance);
    }
    const contentWidth = componentSet.width + SECTION_PADDING * 2;
    const contentHeight = componentSet.height + SECTION_PADDING * 2;
    lightSection.frame.resize(contentWidth, contentHeight);
    darkSection.frame.resize(contentWidth, contentHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + contentWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logInfo(
      "\u2705 Generated Radio.Group ComponentSet with " + components.length + " variants (light + dark)"
    );
    return startY + contentHeight + SECTION_GAP;
  }
  var RADIO_VARIANTS_EXPORT = RADIO_VARIANTS.values;

  // src/generators/refresh-button.ts
  var buttonProps3 = component_registry_default.components.Button.props;
  var variantProp8 = buttonProps3.variant;
  var sizeProp8 = buttonProps3.size;
  var REFRESH_ICON_SIZE = {
    xs: FALLBACK_VALUES.iconSize.xs,
    // size-3 = 12px
    sm: FALLBACK_VALUES.iconSize.sm,
    // size-4 = 16px
    base: FALLBACK_VALUES.iconSize.medium,
    // size-4.5 = 18px
    lg: FALLBACK_VALUES.iconSize.base
    // size-5 = 20px
  };
  function getBorderRadiusForSize(size) {
    const sizeClasses = sizeProp8.classes[size] || "";
    const parsed = parseTailwindClasses(sizeClasses);
    return parsed.borderRadius !== void 0 ? parsed.borderRadius : BORDER_RADIUS.lg;
  }
  function createRefreshButtonComponent(size, loading) {
    const variant = variantProp8.default;
    const variantClasses = variantProp8.classes[variant] || "";
    const variantStyles = parseTailwindClasses(variantClasses);
    const component = figma.createComponent();
    component.name = "size=" + size + ", loading=" + loading;
    component.description = "Refresh button for triggering data refresh";
    const buttonSize = FALLBACK_VALUES.buttonCompactSize[size] || FALLBACK_VALUES.height.base;
    component.layoutMode = "HORIZONTAL";
    component.primaryAxisAlignItems = "CENTER";
    component.counterAxisAlignItems = "CENTER";
    component.primaryAxisSizingMode = "FIXED";
    component.counterAxisSizingMode = "FIXED";
    component.resize(buttonSize, buttonSize);
    component.cornerRadius = getBorderRadiusForSize(size);
    if (variantStyles.fillVariable) {
      const fillVar = getVariableByName(variantStyles.fillVariable);
      if (fillVar) {
        bindFillToVariable(component, fillVar.id);
      }
    }
    if (variantStyles.hasBorder && variantStyles.strokeVariable) {
      const strokeVar = getVariableByName(variantStyles.strokeVariable);
      if (strokeVar) {
        bindStrokeToVariable(component, strokeVar.id, 1);
      }
    }
    const iconSize = REFRESH_ICON_SIZE[size] || FALLBACK_VALUES.iconSize.medium;
    if (loading) {
      const loader = createLoader(iconSize);
      component.appendChild(loader);
    } else {
      const icon = getButtonIcon(DEFAULT_ICONS.refresh, size);
      if ("resize" in icon) {
        icon.resize(iconSize, iconSize);
      }
      if (variantStyles.isWhiteText) {
        bindIconColor(icon, "text-white");
      } else if (variantStyles.textVariable) {
        bindIconColor(icon, variantStyles.textVariable);
      } else {
        bindIconColor(icon, "text-kumo-default");
      }
      component.appendChild(icon);
    }
    return component;
  }
  async function generateRefreshButtonComponents(page, startY) {
    if (startY === void 0) startY = 100;
    figma.currentPage = page;
    const sizes = sizeProp8.values;
    const loadingOptions = [false, true];
    const components = [];
    const rowLabels = [];
    const componentGap = 20;
    const rowGap = 60;
    const labelColumnWidth = 140;
    let currentY = 0;
    for (let lo = 0; lo < loadingOptions.length; lo++) {
      const loading = loadingOptions[lo];
      rowLabels.push({ y: currentY, text: "loading=" + loading });
      let currentX = labelColumnWidth;
      for (let sz = 0; sz < sizes.length; sz++) {
        const component = createRefreshButtonComponent(sizes[sz], loading);
        component.x = currentX;
        component.y = currentY;
        currentX = currentX + component.width + componentGap;
        components.push(component);
      }
      currentY += rowGap;
    }
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "RefreshButton";
    componentSet.description = "RefreshButton component with size and loading state";
    componentSet.layoutMode = "NONE";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height;
    const lightSection = createModeSection(page, "RefreshButton", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2
    );
    const darkSection = createModeSection(page, "RefreshButton", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING;
    for (let li = 0; li < rowLabels.length; li++) {
      const label = rowLabels[li];
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + label.y + GRID_LAYOUT.labelVerticalOffset.mdLg
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (let i = 0; i < components.length; i++) {
      const comp = components[i];
      const instance = comp.createInstance();
      instance.x = comp.x + SECTION_PADDING + labelColumnWidth;
      instance.y = comp.y + SECTION_PADDING;
      darkSection.frame.appendChild(instance);
    }
    for (let di = 0; di < rowLabels.length; di++) {
      const darkLabel = rowLabels[di];
      const darkLabelNode = await createRowLabel(
        darkLabel.text,
        SECTION_PADDING,
        SECTION_PADDING + darkLabel.y + 10
      );
      darkSection.frame.appendChild(darkLabelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2;
    lightSection.frame.resize(totalWidth, totalHeight);
    darkSection.frame.resize(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    const totalComponents = sizes.length * loadingOptions.length;
    logComplete(
      "\u2705 Generated RefreshButton ComponentSet with " + totalComponents + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }
  var REFRESH_BUTTON_SIZES_EXPORT = sizeProp8.values;

  // src/generators/select.ts
  var selectRegistryStyling = component_registry_default.components.Select.styling;
  var _a3, _b2, _c2, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x;
  var selectStyling = {
    trigger: {
      height: (_b2 = (_a3 = selectRegistryStyling == null ? void 0 : selectRegistryStyling.trigger) == null ? void 0 : _a3.height) != null ? _b2 : 36,
      // h-9
      paddingX: (_d = (_c2 = selectRegistryStyling == null ? void 0 : selectRegistryStyling.trigger) == null ? void 0 : _c2.paddingX) != null ? _d : 12,
      // px-3
      borderRadius: (_f = (_e = selectRegistryStyling == null ? void 0 : selectRegistryStyling.trigger) == null ? void 0 : _e.borderRadius) != null ? _f : 8,
      // rounded-lg
      background: VAR_NAMES.color.control,
      text: VAR_NAMES.text.default,
      ring: VAR_NAMES.color.line,
      fontSize: (_h = (_g = selectRegistryStyling == null ? void 0 : selectRegistryStyling.trigger) == null ? void 0 : _g.fontSize) != null ? _h : 16,
      // text-base
      fontWeight: (_j = (_i = selectRegistryStyling == null ? void 0 : selectRegistryStyling.trigger) == null ? void 0 : _i.fontWeight) != null ? _j : 400
      // font-normal
    },
    stateTokens: {
      focus: { ring: VAR_NAMES.color.brand },
      disabled: { opacity: OPACITY.disabled }
    },
    popup: {
      background: VAR_NAMES.color.control,
      ring: VAR_NAMES.color.line,
      borderRadius: (_l = (_k = selectRegistryStyling == null ? void 0 : selectRegistryStyling.popup) == null ? void 0 : _k.borderRadius) != null ? _l : 8,
      // rounded-lg
      padding: (_n = (_m = selectRegistryStyling == null ? void 0 : selectRegistryStyling.popup) == null ? void 0 : _m.padding) != null ? _n : 6,
      // p-1.5
      width: (_p = (_o = selectRegistryStyling == null ? void 0 : selectRegistryStyling.popup) == null ? void 0 : _o.width) != null ? _p : 280
    },
    option: {
      paddingX: (_r = (_q = selectRegistryStyling == null ? void 0 : selectRegistryStyling.option) == null ? void 0 : _q.paddingX) != null ? _r : 8,
      // px-2
      paddingY: (_t = (_s = selectRegistryStyling == null ? void 0 : selectRegistryStyling.option) == null ? void 0 : _s.paddingY) != null ? _t : 6,
      // py-1.5
      borderRadius: (_v = (_u = selectRegistryStyling == null ? void 0 : selectRegistryStyling.option) == null ? void 0 : _u.borderRadius) != null ? _v : 4,
      // rounded
      fontSize: (_x = (_w = selectRegistryStyling == null ? void 0 : selectRegistryStyling.option) == null ? void 0 : _w.fontSize) != null ? _x : 16,
      // text-base
      highlightBackground: VAR_NAMES.color.overlay
    }
  };
  var VARIANT_VALUES6 = ["default", "withLabel", "withError"];
  var OPEN_VALUES4 = [false, true];
  var STATE_VALUES5 = ["default", "focus", "disabled", "loading"];
  var STATE_STYLES6 = {
    default: {
      ringVariable: selectStyling.trigger.ring
    },
    focus: {
      ringVariable: selectStyling.stateTokens.focus.ring
    },
    disabled: {
      ringVariable: selectStyling.trigger.ring,
      opacity: selectStyling.stateTokens.disabled.opacity
    },
    loading: {
      ringVariable: selectStyling.trigger.ring
    }
  };
  var VARIANT_CONFIG5 = {
    default: {},
    withLabel: {
      label: "Country",
      description: "Choose your country of residence"
    },
    withError: {
      label: "Account Type",
      errorMessage: "Please select an account type to continue",
      useErrorRing: true
    }
  };
  function createSkeletonLine(width, height) {
    const skeleton = figma.createFrame();
    skeleton.name = "SkeletonLine";
    skeleton.resize(width, height);
    skeleton.cornerRadius = 4;
    const bgVar = getVariableByName(VAR_NAMES.color.control);
    if (bgVar) {
      bindFillToVariable(skeleton, bgVar.id);
    } else {
      skeleton.fills = [{ type: "SOLID", color: COLORS.skeletonGray }];
    }
    return skeleton;
  }
  async function createSelectComponent(variant, open, state) {
    const variantConfig = VARIANT_CONFIG5[variant] || VARIANT_CONFIG5["default"];
    const component = figma.createComponent();
    component.name = "variant=" + variant + ", open=" + open + ", state=" + state;
    component.description = "Select " + variant + " " + (open ? "open" : "closed") + " in " + state + " state";
    component.layoutMode = "VERTICAL";
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "AUTO";
    component.counterAxisAlignItems = "MIN";
    component.itemSpacing = 4;
    component.fills = [];
    const stateStyle = STATE_STYLES6[state] || STATE_STYLES6["default"];
    if (stateStyle.opacity !== void 0) {
      component.opacity = stateStyle.opacity;
    }
    if (variantConfig.label) {
      const labelText = await createTextNode(variantConfig.label, 14, 500);
      labelText.name = "Label";
      labelText.textAutoResize = "WIDTH_AND_HEIGHT";
      const labelVar = getVariableByName(VAR_NAMES.text.strong);
      if (labelVar) {
        bindTextColorToVariable(labelText, labelVar.id);
      }
      component.appendChild(labelText);
    }
    const trigger = figma.createFrame();
    trigger.name = "Trigger";
    trigger.layoutMode = "HORIZONTAL";
    trigger.primaryAxisAlignItems = "SPACE_BETWEEN";
    trigger.counterAxisAlignItems = "CENTER";
    trigger.primaryAxisSizingMode = "FIXED";
    trigger.counterAxisSizingMode = "FIXED";
    trigger.resize(280, selectStyling.trigger.height);
    trigger.itemSpacing = 8;
    trigger.paddingLeft = selectStyling.trigger.paddingX;
    trigger.paddingRight = selectStyling.trigger.paddingX;
    trigger.paddingTop = 0;
    trigger.paddingBottom = 0;
    trigger.cornerRadius = selectStyling.trigger.borderRadius;
    const bgVar = getVariableByName(selectStyling.trigger.background);
    if (bgVar) {
      bindFillToVariable(trigger, bgVar.id);
    }
    let ringVarName = variantConfig.useErrorRing ? VAR_NAMES.color.danger : stateStyle.ringVariable || VAR_NAMES.color.line;
    const ringVar = getVariableByName(ringVarName);
    if (ringVar) {
      bindStrokeToVariable(trigger, ringVar.id, 1);
    }
    if (state === "loading") {
      const skeleton = createSkeletonLine(128, 16);
      trigger.appendChild(skeleton);
    } else {
      const placeholderText = await createTextNode(
        "Select an option",
        selectStyling.trigger.fontSize,
        selectStyling.trigger.fontWeight
      );
      placeholderText.name = "Value";
      placeholderText.textAutoResize = "WIDTH_AND_HEIGHT";
      const textVar = getVariableByName(selectStyling.trigger.text);
      if (textVar) {
        bindTextColorToVariable(placeholderText, textVar.id);
      }
      trigger.appendChild(placeholderText);
    }
    const caretIconName = "ph-caret-up-down";
    const caret = getButtonIcon(caretIconName, "sm");
    caret.name = "Caret";
    const iconColorToken = state === "disabled" ? "text-kumo-inactive" : "text-kumo-default";
    bindIconColor(caret, iconColorToken);
    trigger.appendChild(caret);
    component.appendChild(trigger);
    if (variantConfig.description) {
      const descText = await createTextNode(variantConfig.description, 12, 400);
      descText.name = "Description";
      descText.textAutoResize = "WIDTH_AND_HEIGHT";
      const descVar = getVariableByName(VAR_NAMES.text.subtle);
      if (descVar) {
        bindTextColorToVariable(descText, descVar.id);
      }
      component.appendChild(descText);
    }
    if (variantConfig.errorMessage) {
      const errorText = await createTextNode(variantConfig.errorMessage, 12, 400);
      errorText.name = "Error";
      errorText.textAutoResize = "WIDTH_AND_HEIGHT";
      const errorVar = getVariableByName(VAR_NAMES.text.danger);
      if (errorVar) {
        bindTextColorToVariable(errorText, errorVar.id);
      }
      component.appendChild(errorText);
    }
    if (open && state !== "loading" && state !== "disabled") {
      const dropdownPanel = figma.createFrame();
      dropdownPanel.name = "Popup";
      dropdownPanel.layoutMode = "VERTICAL";
      dropdownPanel.primaryAxisSizingMode = "AUTO";
      dropdownPanel.counterAxisSizingMode = "FIXED";
      dropdownPanel.resize(280, 1);
      dropdownPanel.itemSpacing = 0;
      dropdownPanel.paddingLeft = selectStyling.popup.padding;
      dropdownPanel.paddingRight = selectStyling.popup.padding;
      dropdownPanel.paddingTop = selectStyling.popup.padding;
      dropdownPanel.paddingBottom = selectStyling.popup.padding;
      dropdownPanel.cornerRadius = selectStyling.popup.borderRadius;
      const dropdownBgVar = getVariableByName(selectStyling.popup.background);
      if (dropdownBgVar) {
        bindFillToVariable(dropdownPanel, dropdownBgVar.id);
      }
      const borderVar = getVariableByName(selectStyling.popup.ring);
      if (borderVar) {
        bindStrokeToVariable(dropdownPanel, borderVar.id, 1);
      }
      const optionLabels = ["Option 1", "Option 2", "Option 3"];
      for (let i = 0; i < optionLabels.length; i++) {
        const optionFrame = figma.createFrame();
        optionFrame.name = "Option " + (i + 1);
        optionFrame.layoutMode = "HORIZONTAL";
        optionFrame.primaryAxisAlignItems = "SPACE_BETWEEN";
        optionFrame.counterAxisAlignItems = "CENTER";
        optionFrame.primaryAxisSizingMode = "FIXED";
        optionFrame.counterAxisSizingMode = "AUTO";
        optionFrame.resize(268, 1);
        optionFrame.itemSpacing = 8;
        optionFrame.paddingLeft = selectStyling.option.paddingX;
        optionFrame.paddingRight = selectStyling.option.paddingX;
        optionFrame.paddingTop = selectStyling.option.paddingY;
        optionFrame.paddingBottom = selectStyling.option.paddingY;
        optionFrame.cornerRadius = selectStyling.option.borderRadius;
        optionFrame.fills = [];
        if (i === 1) {
          const accentVar = getVariableByName(
            selectStyling.option.highlightBackground
          );
          if (accentVar) {
            bindFillToVariable(optionFrame, accentVar.id);
          }
        }
        const optionText = await createTextNode(
          optionLabels[i],
          selectStyling.option.fontSize,
          400
        );
        optionText.name = "Label";
        optionText.textAutoResize = "WIDTH_AND_HEIGHT";
        const optionTextVar = getVariableByName(VAR_NAMES.text.default);
        if (optionTextVar) {
          bindTextColorToVariable(optionText, optionTextVar.id);
        }
        optionFrame.appendChild(optionText);
        if (i === 1) {
          const checkIcon = getButtonIcon("ph-check", "sm");
          checkIcon.name = "Check";
          bindIconColor(checkIcon, "text-kumo-default");
          optionFrame.appendChild(checkIcon);
        }
        dropdownPanel.appendChild(optionFrame);
      }
      component.appendChild(dropdownPanel);
    }
    return component;
  }
  async function generateSelectComponents(page, startY) {
    if (startY === void 0) startY = 100;
    figma.currentPage = page;
    const components = [];
    const rowLabels = [];
    let columnHeaders = [];
    const componentGapX = 24;
    const componentGapY = 40;
    const headerRowHeight = 24;
    const labelColumnWidth = 150;
    const rowComponents = /* @__PURE__ */ new Map();
    for (let vi = 0; vi < VARIANT_VALUES6.length; vi++) {
      const variant = VARIANT_VALUES6[vi];
      rowComponents.set(vi, []);
      for (let oi = 0; oi < OPEN_VALUES4.length; oi++) {
        const open = OPEN_VALUES4[oi];
        for (let si = 0; si < STATE_VALUES5.length; si++) {
          const state = STATE_VALUES5[si];
          const component = await createSelectComponent(variant, open, state);
          rowComponents.get(vi).push(component);
          components.push(component);
        }
      }
    }
    const columnWidths = [];
    const rowHeights = [];
    const numColumns = OPEN_VALUES4.length * STATE_VALUES5.length;
    for (let colIdx = 0; colIdx < numColumns; colIdx++) {
      let maxColWidth = 0;
      for (let rowIdx = 0; rowIdx < VARIANT_VALUES6.length; rowIdx++) {
        const row = rowComponents.get(rowIdx) || [];
        const comp = row[colIdx];
        if (comp && comp.width > maxColWidth) {
          maxColWidth = comp.width;
        }
      }
      columnWidths.push(maxColWidth);
    }
    for (let rowIdx = 0; rowIdx < VARIANT_VALUES6.length; rowIdx++) {
      const row = rowComponents.get(rowIdx) || [];
      let maxRowHeight = 0;
      for (let colIdx = 0; colIdx < row.length; colIdx++) {
        const comp = row[colIdx];
        if (comp && comp.height > maxRowHeight) {
          maxRowHeight = comp.height;
        }
      }
      rowHeights.push(maxRowHeight);
    }
    let yOffset = headerRowHeight;
    for (let rowIdx = 0; rowIdx < VARIANT_VALUES6.length; rowIdx++) {
      const row = rowComponents.get(rowIdx) || [];
      let xOffset = labelColumnWidth;
      const variantValue = VARIANT_VALUES6[rowIdx];
      rowLabels.push({
        y: yOffset,
        text: "variant=" + variantValue
      });
      for (let colIdx = 0; colIdx < row.length; colIdx++) {
        const comp = row[colIdx];
        comp.x = xOffset;
        comp.y = yOffset;
        if (rowIdx === 0) {
          const openIdx = Math.floor(colIdx / STATE_VALUES5.length);
          const stateIdx = colIdx % STATE_VALUES5.length;
          const openVal = OPEN_VALUES4[openIdx];
          const stateVal = STATE_VALUES5[stateIdx];
          columnHeaders.push({
            x: xOffset,
            text: "open=" + openVal + ", state=" + stateVal
          });
        }
        xOffset += columnWidths[colIdx] + componentGapX;
      }
      yOffset += rowHeights[rowIdx] + componentGapY;
    }
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "Select";
    componentSet.description = "Select component with variant, open, and state properties. Use for dropdown selection from a list of options.";
    componentSet.layoutMode = "NONE";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height + headerRowHeight;
    const lightSection = createModeSection(page, "Select", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2
    );
    const darkSection = createModeSection(page, "Select", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + headerRowHeight;
    await createColumnHeaders(
      columnHeaders.map(function(h) {
        return { x: h.x + SECTION_PADDING, text: h.text };
      }),
      SECTION_PADDING,
      lightSection.frame
    );
    for (let li = 0; li < rowLabels.length; li++) {
      const label = rowLabels[li];
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + label.y + GRID_LAYOUT.labelVerticalOffset.md
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (let k = 0; k < components.length; k++) {
      const origComp = components[k];
      const instance = origComp.createInstance();
      instance.x = origComp.x + SECTION_PADDING + labelColumnWidth;
      instance.y = origComp.y + SECTION_PADDING + headerRowHeight;
      darkSection.frame.appendChild(instance);
    }
    await createColumnHeaders(
      columnHeaders.map(function(h) {
        return { x: h.x + SECTION_PADDING, text: h.text };
      }),
      SECTION_PADDING,
      darkSection.frame
    );
    for (let di = 0; di < rowLabels.length; di++) {
      const darkLabel = rowLabels[di];
      const darkLabelNode = await createRowLabel(
        darkLabel.text,
        SECTION_PADDING,
        SECTION_PADDING + darkLabel.y + 8
      );
      darkSection.frame.appendChild(darkLabelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2;
    lightSection.frame.resize(totalWidth, totalHeight);
    darkSection.frame.resize(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logComplete(
      "Generated Select ComponentSet with " + components.length + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }

  // src/generators/sensitive-input.ts
  var inputComponent = component_registry_default.components.Input;
  var inputProps3 = inputComponent.props;
  var inputStyling3 = inputComponent.styling;
  var sizeProp9 = inputProps3.size;
  var variantProp9 = inputProps3.variant;
  var SIZE_VALUES5 = sizeProp9.values;
  var VARIANT_VALUES7 = variantProp9.values;
  var SIZE_WIDTHS = {
    xs: 200,
    sm: 220,
    base: 280,
    lg: 320
  };
  var ICON_SIZES = {
    xs: "sm",
    sm: "sm",
    base: "base",
    lg: "base"
  };
  function getSizeConfigFromRegistry4(size) {
    const dimensions = inputStyling3.dimensions;
    const fallbackDimensions = {
      xs: {
        height: 20,
        paddingX: 6,
        fontSize: 12,
        borderRadius: BORDER_RADIUS.xs
      },
      sm: {
        height: 26,
        paddingX: 8,
        fontSize: 12,
        borderRadius: BORDER_RADIUS.md
      },
      base: {
        height: 36,
        paddingX: 12,
        fontSize: 16,
        borderRadius: BORDER_RADIUS.lg
      },
      lg: {
        height: 40,
        paddingX: 16,
        fontSize: 16,
        borderRadius: BORDER_RADIUS.lg
      }
    };
    const dims = (dimensions == null ? void 0 : dimensions[size]) || (dimensions == null ? void 0 : dimensions["base"]) || fallbackDimensions[size] || fallbackDimensions["base"];
    return {
      height: dims.height,
      paddingX: dims.paddingX,
      fontSize: dims.fontSize,
      borderRadius: dims.borderRadius,
      width: SIZE_WIDTHS[size] || SIZE_WIDTHS["base"],
      iconSize: ICON_SIZES[size] || ICON_SIZES["base"]
    };
  }
  var SIZE_CONFIG5 = {};
  for (let i = 0; i < SIZE_VALUES5.length; i++) {
    const sizeKey = SIZE_VALUES5[i];
    SIZE_CONFIG5[sizeKey] = getSizeConfigFromRegistry4(sizeKey);
  }
  var STATE_VALUES6 = ["default", "focus", "disabled"];
  var MODE_VALUES = ["masked", "revealed"];
  var WITH_LABEL_VALUES3 = [false, true];
  var STATE_STYLES7 = {
    default: {
      ringVariable: VAR_NAMES.color.line
    },
    focus: {
      ringVariable: VAR_NAMES.color.brand
    },
    disabled: {
      ringVariable: VAR_NAMES.color.line,
      opacity: OPACITY.disabled
    }
  };
  var VARIANT_CONFIG6 = {
    default: {
      ringVariable: VAR_NAMES.color.line,
      label: "API Key",
      description: "Keep this key secure"
    },
    error: {
      ringVariable: VAR_NAMES.color.danger,
      label: "API Key",
      errorMessage: "This API key is not valid"
    }
  };
  async function createSensitiveInputComponent(size, variant, state, mode, withLabel) {
    const sizeConfig = SIZE_CONFIG5[size] || SIZE_CONFIG5["base"];
    const variantConfig = VARIANT_CONFIG6[variant] || VARIANT_CONFIG6["default"];
    const stateStyle = STATE_STYLES7[state] || STATE_STYLES7["default"];
    const component = figma.createComponent();
    component.name = "size=" + size + ", variant=" + variant + ", state=" + state + ", mode=" + mode + ", withLabel=" + withLabel;
    component.description = "SensitiveInput " + size + " " + variant + " in " + state + " state, " + mode + (withLabel ? " with Field wrapper" : " bare");
    component.layoutMode = "VERTICAL";
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "AUTO";
    component.counterAxisAlignItems = "MIN";
    component.itemSpacing = 4;
    component.fills = [];
    if (stateStyle.opacity !== void 0) {
      component.opacity = stateStyle.opacity;
    }
    if (withLabel && variantConfig.label) {
      const labelText = await createTextNode(variantConfig.label, 14, 500);
      labelText.name = "Label";
      labelText.textAutoResize = "WIDTH_AND_HEIGHT";
      const labelVar = getVariableByName(VAR_NAMES.text.strong);
      if (labelVar) {
        bindTextColorToVariable(labelText, labelVar.id);
      }
      component.appendChild(labelText);
    }
    const inputFrame = figma.createFrame();
    inputFrame.name = "Input";
    inputFrame.layoutMode = "HORIZONTAL";
    inputFrame.primaryAxisAlignItems = "SPACE_BETWEEN";
    inputFrame.counterAxisAlignItems = "CENTER";
    inputFrame.primaryAxisSizingMode = "FIXED";
    inputFrame.counterAxisSizingMode = "FIXED";
    inputFrame.resize(sizeConfig.width, sizeConfig.height);
    inputFrame.itemSpacing = 8;
    inputFrame.paddingLeft = sizeConfig.paddingX;
    inputFrame.paddingRight = sizeConfig.paddingX;
    inputFrame.paddingTop = 0;
    inputFrame.paddingBottom = 0;
    inputFrame.cornerRadius = sizeConfig.borderRadius;
    const bgVar = getVariableByName(VAR_NAMES.color.control);
    if (bgVar) {
      bindFillToVariable(inputFrame, bgVar.id);
    }
    let ringVarName = variantConfig.ringVariable;
    if (state === "focus" && variant === "default") {
      ringVarName = VAR_NAMES.color.brand;
    } else if (state === "focus" && variant === "error") {
      ringVarName = VAR_NAMES.color.danger;
    }
    const ringVar = getVariableByName(ringVarName);
    if (ringVar) {
      bindStrokeToVariable(inputFrame, ringVar.id, 1);
    }
    if (mode === "masked") {
      const maskedText = await createTextNode(
        "\u25CF\u25CF\u25CF\u25CF\u25CF\u25CF\u25CF\u25CF",
        sizeConfig.fontSize,
        400
      );
      maskedText.name = "MaskedValue";
      maskedText.textAutoResize = "WIDTH_AND_HEIGHT";
      const maskedTextVar = getVariableByName(VAR_NAMES.text.default);
      if (maskedTextVar) {
        bindTextColorToVariable(maskedText, maskedTextVar.id);
      }
      inputFrame.appendChild(maskedText);
    } else {
      const revealedText = await createTextNode(
        "sk_live_abc123",
        sizeConfig.fontSize,
        400
      );
      revealedText.name = "Value";
      revealedText.textAutoResize = "WIDTH_AND_HEIGHT";
      const revealedTextVar = getVariableByName(VAR_NAMES.text.default);
      if (revealedTextVar) {
        bindTextColorToVariable(revealedText, revealedTextVar.id);
      }
      inputFrame.appendChild(revealedText);
    }
    const eyeIconName = mode === "revealed" ? "ph-eye-slash" : "ph-eye";
    const eyeIcon = getButtonIcon(eyeIconName, sizeConfig.iconSize);
    eyeIcon.name = "EyeIcon";
    const iconColorToken = state === "disabled" ? "text-kumo-inactive" : "text-kumo-subtle";
    bindIconColor(eyeIcon, iconColorToken);
    inputFrame.appendChild(eyeIcon);
    component.appendChild(inputFrame);
    if (withLabel && variantConfig.description && variant === "default") {
      const descText = await createTextNode(variantConfig.description, 12, 400);
      descText.name = "Description";
      descText.textAutoResize = "WIDTH_AND_HEIGHT";
      const descVar = getVariableByName(VAR_NAMES.text.subtle);
      if (descVar) {
        bindTextColorToVariable(descText, descVar.id);
      }
      component.appendChild(descText);
    }
    if (withLabel && variantConfig.errorMessage && variant === "error") {
      const errorText = await createTextNode(variantConfig.errorMessage, 12, 400);
      errorText.name = "Error";
      errorText.textAutoResize = "WIDTH_AND_HEIGHT";
      const errorVar = getVariableByName(VAR_NAMES.text.danger);
      if (errorVar) {
        bindTextColorToVariable(errorText, errorVar.id);
      }
      component.appendChild(errorText);
    }
    return component;
  }
  async function generateSensitiveInputComponents(page, startY) {
    if (startY === void 0) startY = 100;
    figma.currentPage = page;
    const components = [];
    const rowLabels = [];
    let columnHeaders = [];
    const componentGapX = 24;
    const componentGapY = 40;
    const headerRowHeight = 24;
    const labelColumnWidth = 220;
    const rowComponents = /* @__PURE__ */ new Map();
    let rowIndex = 0;
    for (let si = 0; si < SIZE_VALUES5.length; si++) {
      const size = SIZE_VALUES5[si];
      for (let wli = 0; wli < WITH_LABEL_VALUES3.length; wli++) {
        const withLabel = WITH_LABEL_VALUES3[wli];
        rowComponents.set(rowIndex, []);
        for (let vi = 0; vi < VARIANT_VALUES7.length; vi++) {
          const variant = VARIANT_VALUES7[vi];
          for (let sti = 0; sti < STATE_VALUES6.length; sti++) {
            const state = STATE_VALUES6[sti];
            for (let mi = 0; mi < MODE_VALUES.length; mi++) {
              const mode = MODE_VALUES[mi];
              const component = await createSensitiveInputComponent(
                size,
                variant,
                state,
                mode,
                withLabel
              );
              rowComponents.get(rowIndex).push(component);
              components.push(component);
            }
          }
        }
        rowIndex++;
      }
    }
    const columnWidths = [];
    const rowHeights = [];
    const numColumns = VARIANT_VALUES7.length * STATE_VALUES6.length * MODE_VALUES.length;
    const totalRows = SIZE_VALUES5.length * WITH_LABEL_VALUES3.length;
    for (let colIdx = 0; colIdx < numColumns; colIdx++) {
      let maxColWidth = 0;
      for (let rowIdx = 0; rowIdx < totalRows; rowIdx++) {
        const row = rowComponents.get(rowIdx) || [];
        const comp = row[colIdx];
        if (comp && comp.width > maxColWidth) {
          maxColWidth = comp.width;
        }
      }
      columnWidths.push(maxColWidth);
    }
    for (let rowIdx = 0; rowIdx < totalRows; rowIdx++) {
      const row = rowComponents.get(rowIdx) || [];
      let maxRowHeight = 0;
      for (let colIdx = 0; colIdx < row.length; colIdx++) {
        const comp = row[colIdx];
        if (comp && comp.height > maxRowHeight) {
          maxRowHeight = comp.height;
        }
      }
      rowHeights.push(maxRowHeight);
    }
    let yOffset = headerRowHeight;
    let currentRowIndex = 0;
    for (let si2 = 0; si2 < SIZE_VALUES5.length; si2++) {
      const sizeValue = SIZE_VALUES5[si2];
      for (let wli2 = 0; wli2 < WITH_LABEL_VALUES3.length; wli2++) {
        const withLabelValue = WITH_LABEL_VALUES3[wli2];
        const row = rowComponents.get(currentRowIndex) || [];
        let xOffset = labelColumnWidth;
        rowLabels.push({
          y: yOffset,
          text: "size=" + sizeValue + ", withLabel=" + withLabelValue
        });
        for (let colIdx = 0; colIdx < row.length; colIdx++) {
          const comp = row[colIdx];
          comp.x = xOffset;
          comp.y = yOffset;
          if (currentRowIndex === 0) {
            const variantIdx = Math.floor(
              colIdx / (STATE_VALUES6.length * MODE_VALUES.length)
            );
            const stateIdx = Math.floor(
              colIdx % (STATE_VALUES6.length * MODE_VALUES.length) / MODE_VALUES.length
            );
            const modeIdx = colIdx % MODE_VALUES.length;
            const variantVal = VARIANT_VALUES7[variantIdx];
            const stateVal = STATE_VALUES6[stateIdx];
            const modeVal = MODE_VALUES[modeIdx];
            columnHeaders.push({
              x: xOffset,
              text: "variant=" + variantVal + ", state=" + stateVal + ", mode=" + modeVal
            });
          }
          xOffset += columnWidths[colIdx] + componentGapX;
        }
        yOffset += rowHeights[currentRowIndex] + componentGapY;
        currentRowIndex++;
      }
    }
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "SensitiveInput";
    componentSet.description = "SensitiveInput component for passwords and API keys. Shows masked dots or revealed text with eye toggle.";
    componentSet.layoutMode = "NONE";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height + headerRowHeight;
    const lightSection = createModeSection(page, "SensitiveInput", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2
    );
    const darkSection = createModeSection(page, "SensitiveInput", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + headerRowHeight;
    await createColumnHeaders(
      columnHeaders.map(function(h) {
        return { x: h.x + SECTION_PADDING, text: h.text };
      }),
      SECTION_PADDING,
      lightSection.frame
    );
    for (let li = 0; li < rowLabels.length; li++) {
      const label = rowLabels[li];
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + label.y + GRID_LAYOUT.labelVerticalOffset.md
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (let k = 0; k < components.length; k++) {
      const origComp = components[k];
      const instance = origComp.createInstance();
      instance.x = origComp.x + SECTION_PADDING + labelColumnWidth;
      instance.y = origComp.y + SECTION_PADDING + headerRowHeight;
      darkSection.frame.appendChild(instance);
    }
    await createColumnHeaders(
      columnHeaders.map(function(h) {
        return { x: h.x + SECTION_PADDING, text: h.text };
      }),
      SECTION_PADDING,
      darkSection.frame
    );
    for (let di = 0; di < rowLabels.length; di++) {
      const darkLabel = rowLabels[di];
      const darkLabelNode = await createRowLabel(
        darkLabel.text,
        SECTION_PADDING,
        SECTION_PADDING + darkLabel.y + 8
      );
      darkSection.frame.appendChild(darkLabelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2;
    lightSection.frame.resize(totalWidth, totalHeight);
    darkSection.frame.resize(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logComplete(
      "Generated SensitiveInput ComponentSet with " + components.length + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }

  // src/generators/surface.ts
  async function createSurfaceComponent() {
    const component = figma.createComponent();
    component.name = "Surface";
    component.description = "A container component with shadow and border for creating elevated surfaces.";
    component.layoutMode = "VERTICAL";
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "AUTO";
    component.primaryAxisAlignItems = "MIN";
    component.counterAxisAlignItems = "MIN";
    component.paddingLeft = theme_data_default.tailwind.spacing.scale["4"];
    component.paddingRight = theme_data_default.tailwind.spacing.scale["4"];
    component.paddingTop = theme_data_default.tailwind.spacing.scale["4"];
    component.paddingBottom = theme_data_default.tailwind.spacing.scale["4"];
    component.itemSpacing = theme_data_default.tailwind.spacing.scale["2"];
    component.cornerRadius = BORDER_RADIUS.lg;
    const bgVar = getVariableByName(VAR_NAMES.color.base);
    if (bgVar) {
      bindFillToVariable(component, bgVar.id);
    }
    const borderVar = getVariableByName(VAR_NAMES.color.line);
    if (borderVar) {
      bindStrokeToVariable(component, borderVar.id, 1);
    }
    component.effects = [
      {
        type: "DROP_SHADOW",
        color: { r: 0, g: 0, b: 0, a: SHADOWS.xs.opacity },
        offset: { x: SHADOWS.xs.offsetX, y: SHADOWS.xs.offsetY },
        radius: SHADOWS.xs.blur,
        spread: SHADOWS.xs.spread,
        visible: true,
        blendMode: "NORMAL"
      }
    ];
    const contentText = await createTextNode(
      "Surface content",
      FONT_SIZE.base,
      // 14px from theme-kumo.css
      FALLBACK_VALUES.fontWeight.normal
      // 400
    );
    contentText.name = "Content";
    contentText.textAutoResize = "WIDTH_AND_HEIGHT";
    const textVar = getVariableByName(VAR_NAMES.text.default);
    if (textVar) {
      bindTextColorToVariable(contentText, textVar.id);
    }
    component.appendChild(contentText);
    return component;
  }
  async function generateSurfaceComponents(page, startY) {
    if (startY === void 0) startY = 100;
    figma.currentPage = page;
    const components = [];
    const rowLabels = [];
    const labelColumnWidth = 100;
    const component = await createSurfaceComponent();
    component.x = labelColumnWidth;
    component.y = 0;
    rowLabels.push({ y: 0, text: "default" });
    components.push(component);
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "Surface";
    componentSet.description = "A polymorphic container component for creating elevated surfaces with shadow and border.";
    componentSet.layoutMode = "NONE";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height;
    const lightSection = createModeSection(page, "Surface", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2
    );
    const darkSection = createModeSection(page, "Surface", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING;
    for (let li = 0; li < rowLabels.length; li++) {
      const label = rowLabels[li];
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + label.y + GRID_LAYOUT.labelVerticalOffset.md
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (let k = 0; k < components.length; k++) {
      const origComp = components[k];
      const instance = origComp.createInstance();
      instance.x = origComp.x + SECTION_PADDING + labelColumnWidth;
      instance.y = origComp.y + SECTION_PADDING;
      darkSection.frame.appendChild(instance);
    }
    for (let di = 0; di < rowLabels.length; di++) {
      const darkLabel = rowLabels[di];
      const darkLabelNode = await createRowLabel(
        darkLabel.text,
        SECTION_PADDING,
        SECTION_PADDING + darkLabel.y + 8
      );
      darkSection.frame.appendChild(darkLabelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2;
    lightSection.frame.resize(totalWidth, totalHeight);
    darkSection.frame.resize(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logComplete(
      "Generated Surface ComponentSet with " + components.length + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }

  // src/generators/switch.ts
  var switchProps = component_registry_default.components.Switch.props;
  var variantProp10 = switchProps.variant;
  var sizeProp10 = switchProps.size;
  function parseSwitchDimensions(size) {
    const sizeClasses = sizeProp10.classes[size] || "";
    const heightMatch = sizeClasses.match(/h-(\d+(?:\.\d+)?)/);
    const widthMatch = sizeClasses.match(/w-(\d+(?:\.\d+)?)/);
    if (heightMatch && widthMatch) {
      const heightUnits = parseFloat(heightMatch[1]);
      const widthUnits = parseFloat(widthMatch[1]);
      return {
        width: widthUnits * 4,
        height: heightUnits * 4
      };
    }
    const fallbackDimensions = {
      sm: { width: 34, height: 22 },
      // h-5.5 w-8.5 = 5.5*4, 8.5*4
      base: { width: 42, height: 26 },
      // h-6.5 w-10.5 = 6.5*4, 10.5*4
      lg: { width: 50, height: 30 }
      // h-7.5 w-12.5 = 7.5*4, 12.5*4
    };
    return fallbackDimensions[size] || fallbackDimensions.base;
  }
  var SWITCH_DIMENSIONS = {};
  for (let i = 0; i < sizeProp10.values.length; i++) {
    const sizeValue = sizeProp10.values[i];
    SWITCH_DIMENSIONS[sizeValue] = parseSwitchDimensions(sizeValue);
  }
  var SWITCH_PADDING = theme_data_default.tailwind.spacing.scale["1"];
  var SWITCH_LABEL_GAP = SPACING.base;
  function createSwitchThumb(size, checked) {
    const dimensions = SWITCH_DIMENSIONS[size];
    const thumbSize = dimensions.height - SWITCH_PADDING * 2;
    const thumb = figma.createEllipse();
    thumb.name = "Thumb";
    thumb.resize(thumbSize, thumbSize);
    thumb.fills = [
      {
        type: "SOLID",
        color: { r: 1, g: 1, b: 1 }
      }
    ];
    if (checked) {
      thumb.x = dimensions.width - thumbSize - SWITCH_PADDING;
    } else {
      thumb.x = SWITCH_PADDING;
    }
    thumb.y = SWITCH_PADDING;
    return thumb;
  }
  function createSwitchTrack(size, variant, checked, disabled) {
    const dimensions = SWITCH_DIMENSIONS[size];
    const track = figma.createFrame();
    track.name = "Switch Track";
    track.resize(dimensions.width, dimensions.height);
    track.layoutMode = "NONE";
    track.cornerRadius = BORDER_RADIUS.full;
    let bgVariableName = VAR_NAMES.color.recessed;
    if (checked && !disabled) {
      if (variant === "error") {
        bgVariableName = VAR_NAMES.color.danger;
      } else {
        bgVariableName = VAR_NAMES.color.brand;
      }
    }
    const bgVar = getVariableByName(bgVariableName);
    if (bgVar) {
      bindFillToVariable(track, bgVar.id);
    }
    const thumb = createSwitchThumb(size, checked);
    track.appendChild(thumb);
    return track;
  }
  async function createSwitchComponent(size, variant, checked, disabled, labelText) {
    return createSwitchWithLayout(
      size,
      variant,
      checked,
      disabled,
      true,
      labelText
    );
  }
  function getSwitchLabel() {
    return "Label";
  }
  async function createSwitchWithLayout(size, variant, checked, disabled, controlFirst, labelText) {
    const component = figma.createComponent();
    component.name = "size=" + size + ", checked=" + checked + ", variant=" + variant + ", disabled=" + disabled + ", controlFirst=" + controlFirst;
    const variantDesc = variantProp10.descriptions[variant] || "";
    const sizeDesc = sizeProp10.descriptions[size] || "";
    const layoutDesc = controlFirst ? "Switch appears before label" : "Label appears before switch";
    component.description = variantDesc + " - " + sizeDesc + ". " + layoutDesc;
    component.layoutMode = "HORIZONTAL";
    component.primaryAxisAlignItems = "MIN";
    component.counterAxisAlignItems = "CENTER";
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "AUTO";
    component.itemSpacing = SWITCH_LABEL_GAP;
    component.fills = [];
    const switchTrack = createSwitchTrack(size, variant, checked, disabled);
    const label = await createTextNode(labelText, FONT_SIZE.base, 500);
    const textVar = getVariableByName(VAR_NAMES.text.default);
    if (textVar) {
      bindTextColorToVariable(label, textVar.id);
    }
    if (controlFirst) {
      component.appendChild(switchTrack);
      component.appendChild(label);
    } else {
      component.appendChild(label);
      component.appendChild(switchTrack);
    }
    if (disabled) {
      component.opacity = OPACITY.disabled;
    }
    return component;
  }
  async function createSwitchItem(checked, disabled, controlFirst, labelText) {
    const item = figma.createFrame();
    item.name = "Switch.Item";
    item.layoutMode = "HORIZONTAL";
    item.primaryAxisAlignItems = "MIN";
    item.counterAxisAlignItems = "CENTER";
    item.primaryAxisSizingMode = "AUTO";
    item.counterAxisSizingMode = "AUTO";
    item.itemSpacing = SWITCH_LABEL_GAP;
    item.fills = [];
    const switchTrack = createSwitchTrack("base", "default", checked, disabled);
    const label = await createTextNode(labelText, FONT_SIZE.base, 500);
    const textVar = getVariableByName(VAR_NAMES.text.default);
    if (textVar) {
      bindTextColorToVariable(label, textVar.id);
    }
    if (controlFirst) {
      item.appendChild(switchTrack);
      item.appendChild(label);
    } else {
      item.appendChild(label);
      item.appendChild(switchTrack);
    }
    if (disabled) {
      item.opacity = OPACITY.disabled;
    }
    return item;
  }
  async function createSwitchGroupComponent(hasDescription, hasError, controlFirst) {
    const component = figma.createComponent();
    component.name = "hasDescription=" + hasDescription + ", hasError=" + hasError + ", controlFirst=" + controlFirst;
    component.description = "Switch group with fieldset and legend. " + (hasDescription ? "Includes description text. " : "") + (hasError ? "Shows error message. " : "") + (controlFirst ? "Switches appear before labels." : "Labels appear before switches.");
    component.layoutMode = "VERTICAL";
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "AUTO";
    component.itemSpacing = theme_data_default.tailwind.spacing.scale["4"];
    component.paddingLeft = theme_data_default.tailwind.spacing.scale["4"];
    component.paddingRight = theme_data_default.tailwind.spacing.scale["4"];
    component.paddingTop = theme_data_default.tailwind.spacing.scale["4"];
    component.paddingBottom = theme_data_default.tailwind.spacing.scale["4"];
    component.cornerRadius = BORDER_RADIUS.lg;
    const borderVar = getVariableByName(VAR_NAMES.color.line);
    if (borderVar) {
      component.strokes = [
        figma.variables.setBoundVariableForPaint(
          { type: "SOLID", color: { r: 0, g: 0, b: 0 } },
          "color",
          borderVar
        )
      ];
      component.strokeWeight = 1;
    }
    component.fills = [];
    const legend = await createTextNode(
      "Notification settings",
      FONT_SIZE.lg,
      500
    );
    const textVar = getVariableByName(VAR_NAMES.text.default);
    if (textVar) {
      bindTextColorToVariable(legend, textVar.id);
    }
    component.appendChild(legend);
    const itemsContainer = figma.createFrame();
    itemsContainer.name = "Items";
    itemsContainer.layoutMode = "VERTICAL";
    itemsContainer.primaryAxisSizingMode = "AUTO";
    itemsContainer.counterAxisSizingMode = "AUTO";
    itemsContainer.itemSpacing = SPACING.base;
    itemsContainer.fills = [];
    const item1 = await createSwitchItem(
      true,
      false,
      controlFirst,
      "Email notifications"
    );
    const item2 = await createSwitchItem(
      false,
      false,
      controlFirst,
      "SMS notifications"
    );
    const item3 = await createSwitchItem(
      true,
      false,
      controlFirst,
      "Push notifications"
    );
    itemsContainer.appendChild(item1);
    itemsContainer.appendChild(item2);
    itemsContainer.appendChild(item3);
    component.appendChild(itemsContainer);
    if (hasError) {
      const errorText = await createTextNode(
        "You must enable at least one notification method",
        FONT_SIZE.xs,
        400
      );
      const errorVar = getVariableByName(VAR_NAMES.text.danger);
      if (errorVar) {
        bindTextColorToVariable(errorText, errorVar.id);
      }
      component.appendChild(errorText);
    }
    if (hasDescription) {
      const descText = await createTextNode(
        "Choose how you want to be notified about important updates",
        FONT_SIZE.xs,
        400
      );
      const mutedVar = getVariableByName(VAR_NAMES.text.subtle);
      if (mutedVar) {
        bindTextColorToVariable(descText, mutedVar.id);
      }
      component.appendChild(descText);
    }
    return component;
  }
  async function generateSwitchComponents(page, startY) {
    if (startY === void 0) startY = 100;
    figma.currentPage = page;
    const sizes = sizeProp10.values;
    const components = [];
    const rowLabels = [];
    const componentGap = 24;
    const rowGap = GRID_LAYOUT.rowGap.standard;
    const headerRowHeight = GRID_LAYOUT.headerRowHeight;
    const labelColumnWidth = GRID_LAYOUT.labelColumnWidth.widest;
    const columnHeaderTexts = ["size=sm", "size=base", "size=lg"];
    let currentY = headerRowHeight;
    rowLabels.push({ y: currentY, text: "checked=false, variant=default" });
    let currentX = labelColumnWidth;
    for (let i = 0; i < sizes.length; i++) {
      const component = await createSwitchComponent(
        sizes[i],
        "default",
        false,
        false,
        getSwitchLabel()
      );
      component.x = currentX;
      component.y = currentY;
      currentX = currentX + component.width + componentGap;
      components.push(component);
    }
    currentY = currentY + rowGap;
    rowLabels.push({ y: currentY, text: "checked=true, variant=default" });
    currentX = labelColumnWidth;
    for (let i = 0; i < sizes.length; i++) {
      const component = await createSwitchComponent(
        sizes[i],
        "default",
        true,
        false,
        getSwitchLabel()
      );
      component.x = currentX;
      component.y = currentY;
      currentX = currentX + component.width + componentGap;
      components.push(component);
    }
    currentY = currentY + rowGap;
    rowLabels.push({
      y: currentY,
      text: "checked=false, variant=default, disabled=true"
    });
    currentX = labelColumnWidth;
    for (let i = 0; i < sizes.length; i++) {
      const component = await createSwitchComponent(
        sizes[i],
        "default",
        false,
        true,
        getSwitchLabel()
      );
      component.x = currentX;
      component.y = currentY;
      currentX = currentX + component.width + componentGap;
      components.push(component);
    }
    currentY = currentY + rowGap;
    rowLabels.push({
      y: currentY,
      text: "checked=true, variant=default, disabled=true"
    });
    currentX = labelColumnWidth;
    for (let i = 0; i < sizes.length; i++) {
      const component = await createSwitchComponent(
        sizes[i],
        "default",
        true,
        true,
        getSwitchLabel()
      );
      component.x = currentX;
      component.y = currentY;
      currentX = currentX + component.width + componentGap;
      components.push(component);
    }
    currentY = currentY + rowGap;
    rowLabels.push({ y: currentY, text: "checked=false, variant=error" });
    currentX = labelColumnWidth;
    for (let i = 0; i < sizes.length; i++) {
      const component = await createSwitchComponent(
        sizes[i],
        "error",
        false,
        false,
        getSwitchLabel()
      );
      component.x = currentX;
      component.y = currentY;
      currentX = currentX + component.width + componentGap;
      components.push(component);
    }
    currentY = currentY + rowGap;
    rowLabels.push({ y: currentY, text: "checked=true, variant=error" });
    currentX = labelColumnWidth;
    for (let i = 0; i < sizes.length; i++) {
      const component = await createSwitchComponent(
        sizes[i],
        "error",
        true,
        false,
        getSwitchLabel()
      );
      component.x = currentX;
      component.y = currentY;
      currentX = currentX + component.width + componentGap;
      components.push(component);
    }
    currentY = currentY + rowGap;
    rowLabels.push({
      y: currentY,
      text: "checked=false, variant=error, disabled=true"
    });
    currentX = labelColumnWidth;
    for (let i = 0; i < sizes.length; i++) {
      const component = await createSwitchComponent(
        sizes[i],
        "error",
        false,
        true,
        getSwitchLabel()
      );
      component.x = currentX;
      component.y = currentY;
      currentX = currentX + component.width + componentGap;
      components.push(component);
    }
    currentY = currentY + rowGap;
    rowLabels.push({
      y: currentY,
      text: "checked=true, variant=error, disabled=true"
    });
    currentX = labelColumnWidth;
    for (let i = 0; i < sizes.length; i++) {
      const component = await createSwitchComponent(
        sizes[i],
        "error",
        true,
        true,
        getSwitchLabel()
      );
      component.x = currentX;
      component.y = currentY;
      currentX = currentX + component.width + componentGap;
      components.push(component);
    }
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "Switch";
    componentSet.description = "Switch component with size (sm/base/lg), checked (false/true), variant (default/error), and disabled properties. Includes label text.";
    componentSet.layoutMode = "NONE";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height + headerRowHeight;
    const lightSection = createModeSection(page, "Switch", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2
    );
    const darkSection = createModeSection(page, "Switch", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + headerRowHeight;
    let columnHeaders = [];
    for (let i = 0; i < Math.min(3, components.length); i++) {
      columnHeaders.push({
        x: components[i].x + SECTION_PADDING,
        text: columnHeaderTexts[i]
      });
    }
    await createColumnHeaders(columnHeaders, SECTION_PADDING, lightSection.frame);
    for (let i = 0; i < rowLabels.length; i++) {
      const label = rowLabels[i];
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + label.y + GRID_LAYOUT.labelVerticalOffset.sm
        // vertically center with switch
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (let i = 0; i < components.length; i++) {
      const component = components[i];
      const instance = component.createInstance();
      instance.x = component.x + SECTION_PADDING + labelColumnWidth;
      instance.y = component.y + SECTION_PADDING + headerRowHeight;
      darkSection.frame.appendChild(instance);
    }
    await createColumnHeaders(columnHeaders, SECTION_PADDING, darkSection.frame);
    for (let i = 0; i < rowLabels.length; i++) {
      const label = rowLabels[i];
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + label.y + GRID_LAYOUT.labelVerticalOffset.sm
      );
      darkSection.frame.appendChild(labelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2;
    lightSection.frame.resize(totalWidth, totalHeight);
    darkSection.frame.resize(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logInfo(
      "\u2705 Generated Switch ComponentSet with " + components.length + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }
  async function generateSwitchGroupComponents(page, startY) {
    if (startY === void 0) startY = 100;
    logInfo("Switch.Group: Starting generation at Y=" + startY);
    figma.currentPage = page;
    const components = [];
    const hasDescriptionValues = [false, true];
    const hasErrorValues = [false, true];
    const controlFirstValues = [true, false];
    for (let d = 0; d < hasDescriptionValues.length; d++) {
      for (let e = 0; e < hasErrorValues.length; e++) {
        for (let c = 0; c < controlFirstValues.length; c++) {
          const component = await createSwitchGroupComponent(
            hasDescriptionValues[d],
            hasErrorValues[e],
            controlFirstValues[c]
          );
          components.push(component);
        }
      }
    }
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "Switch.Group";
    componentSet.description = "Switch group with fieldset, legend, optional description and error message. Use for multiple related switches. Properties: hasDescription, hasError, controlFirst.";
    componentSet.layoutMode = "HORIZONTAL";
    componentSet.layoutWrap = "WRAP";
    componentSet.itemSpacing = 24;
    componentSet.counterAxisSpacing = 24;
    componentSet.primaryAxisSizingMode = "AUTO";
    componentSet.counterAxisSizingMode = "AUTO";
    const lightSection = createModeSection(page, "Switch.Group", "light");
    const darkSection = createModeSection(page, "Switch.Group", "dark");
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING;
    componentSet.y = SECTION_PADDING;
    for (let i = 0; i < components.length; i++) {
      const comp = components[i];
      const instance = comp.createInstance();
      instance.x = comp.x + SECTION_PADDING;
      instance.y = comp.y + SECTION_PADDING;
      darkSection.frame.appendChild(instance);
    }
    const contentWidth = componentSet.width + SECTION_PADDING * 2;
    const contentHeight = componentSet.height + SECTION_PADDING * 2;
    lightSection.frame.resize(contentWidth, contentHeight);
    darkSection.frame.resize(contentWidth, contentHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + contentWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logInfo(
      "\u2705 Generated Switch.Group ComponentSet with " + components.length + " variants (light + dark)"
    );
    return startY + contentHeight + SECTION_GAP;
  }
  var SWITCH_VARIANTS_EXPORT = variantProp10.values;
  var SWITCH_SIZES_EXPORT = sizeProp10.values;

  // src/generators/table.ts
  var tableComponent = component_registry_default.components.Table;
  var CELL_PADDING = theme_data_default.tailwind.spacing.scale["3"];
  var CHECKBOX_SIZE = theme_data_default.tailwind.spacing.scale["4"];
  var SAMPLE_DATA = {
    headers: ["Name", "Status", "Type"],
    rows: [
      { cells: ["Resource 1", "Active", "File"], checked: false },
      { cells: ["Resource 2", "Pending", "Folder"], checked: false },
      { cells: ["Resource 3", "Active", "File"], checked: false }
    ]
  };
  var TABLE_CONFIGS = [
    { layout: "auto", hasSelectedRow: false },
    { layout: "auto", hasSelectedRow: true },
    { layout: "fixed", hasSelectedRow: false },
    { layout: "fixed", hasSelectedRow: true }
  ];
  function getTableCellConfig() {
    return {
      padding: CELL_PADDING,
      // p-3 = 12px
      borderWidth: FALLBACK_VALUES.strokeWeight,
      // 1px
      borderVariable: VAR_NAMES.color.line
    };
  }
  function getTableHeaderConfig() {
    return {
      fontSize: FONT_SIZE.base,
      // 14px
      fontWeight: FALLBACK_VALUES.fontWeight.semiBold,
      // font-semibold = 600
      textVariable: VAR_NAMES.text.default,
      bgVariable: VAR_NAMES.color.base,
      padding: CELL_PADDING
    };
  }
  function getTableBodyCellConfig() {
    return {
      fontSize: FONT_SIZE.base,
      // 14px
      fontWeight: FALLBACK_VALUES.fontWeight.normal,
      // 400
      textVariable: VAR_NAMES.text.default
    };
  }
  function getTableSelectedRowConfig() {
    return {
      bgVariable: VAR_NAMES.color.tint
      // bg-kumo-tint
    };
  }
  function getTableCheckboxCellConfig() {
    return {
      boxSize: CHECKBOX_SIZE,
      // 16px
      borderRadius: BORDER_RADIUS.sm,
      // 2px (rounded-sm)
      uncheckedBgVariable: VAR_NAMES.color.base,
      checkedBgVariable: VAR_NAMES.color.contrast,
      // color-kumo-contrast (inverse of base)
      borderVariable: VAR_NAMES.color.line,
      iconName: "ph-check",
      iconSize: 12,
      // Small icon inside 16px box
      iconColor: "text-kumo-inverse"
    };
  }
  function getTableCompleteConfig(config) {
    return {
      layout: config.layout,
      hasSelectedRow: config.hasSelectedRow,
      cellConfig: getTableCellConfig(),
      headerConfig: getTableHeaderConfig(),
      bodyCellConfig: getTableBodyCellConfig(),
      selectedRowConfig: config.hasSelectedRow ? getTableSelectedRowConfig() : null,
      sampleData: SAMPLE_DATA
    };
  }
  function getVariantName2(config) {
    const parts = [];
    parts.push(`layout=${config.layout}`);
    parts.push(`hasSelectedRow=${config.hasSelectedRow}`);
    return parts.join(", ");
  }
  function getRowLabelText(config) {
    const parts = [];
    parts.push(`layout=${config.layout}`);
    if (config.hasSelectedRow) parts.push("selected");
    return parts.join(", ");
  }
  function createTableCheckboxBox(checked) {
    const checkboxConfig = getTableCheckboxCellConfig();
    const box = figma.createFrame();
    box.name = "Checkbox Box";
    box.resize(checkboxConfig.boxSize, checkboxConfig.boxSize);
    box.layoutMode = "HORIZONTAL";
    box.primaryAxisAlignItems = "CENTER";
    box.counterAxisAlignItems = "CENTER";
    box.primaryAxisSizingMode = "FIXED";
    box.counterAxisSizingMode = "FIXED";
    box.cornerRadius = checkboxConfig.borderRadius;
    const bgVariable = checked ? checkboxConfig.checkedBgVariable : checkboxConfig.uncheckedBgVariable;
    const bgVar = getVariableByName(bgVariable);
    if (bgVar) {
      bindFillToVariable(box, bgVar.id);
    }
    const borderVar = getVariableByName(checkboxConfig.borderVariable);
    if (borderVar) {
      bindStrokeToVariable(box, borderVar.id, 1);
    }
    if (checked) {
      const iconInstance = createIconInstance(
        checkboxConfig.iconName,
        checkboxConfig.iconSize
      );
      if (iconInstance) {
        bindIconColor(iconInstance, checkboxConfig.iconColor);
        box.appendChild(iconInstance);
      }
    }
    return box;
  }
  async function createTableCheckboxCell(isHeader, isSelected, checked, width) {
    const cellConfig = getTableCellConfig();
    const headerConfig = getTableHeaderConfig();
    const selectedRowConfig = getTableSelectedRowConfig();
    const cell = figma.createFrame();
    cell.name = isHeader ? "Check Head" : "Check Cell";
    cell.resize(width, isHeader ? 44 : 48);
    cell.layoutMode = "HORIZONTAL";
    cell.primaryAxisAlignItems = "CENTER";
    cell.counterAxisAlignItems = "CENTER";
    cell.paddingLeft = cellConfig.padding;
    cell.paddingRight = cellConfig.padding;
    cell.paddingTop = cellConfig.padding;
    cell.paddingBottom = cellConfig.padding;
    if (isHeader) {
      const bgVar = getVariableByName(headerConfig.bgVariable);
      if (bgVar) {
        bindFillToVariable(cell, bgVar.id);
      }
    } else if (isSelected) {
      const bgVar = getVariableByName(selectedRowConfig.bgVariable);
      if (bgVar) {
        bindFillToVariable(cell, bgVar.id);
      }
    } else {
      cell.fills = [];
    }
    const borderVar = getVariableByName(cellConfig.borderVariable);
    if (borderVar) {
      bindStrokeToVariable(cell, borderVar.id, cellConfig.borderWidth);
      cell.strokesIncludedInLayout = true;
      cell.strokeTopWeight = 0;
      cell.strokeLeftWeight = 0;
      cell.strokeRightWeight = 0;
      cell.strokeBottomWeight = cellConfig.borderWidth;
    }
    const checkboxBox = createTableCheckboxBox(checked);
    cell.appendChild(checkboxBox);
    return cell;
  }
  async function createTableCell(text, isHeader, isSelected, width) {
    const cellConfig = getTableCellConfig();
    const headerConfig = getTableHeaderConfig();
    const bodyCellConfig = getTableBodyCellConfig();
    const selectedRowConfig = getTableSelectedRowConfig();
    const cell = figma.createFrame();
    cell.name = isHeader ? "Header Cell" : "Body Cell";
    cell.resize(width, isHeader ? 44 : 48);
    cell.layoutMode = "HORIZONTAL";
    cell.primaryAxisAlignItems = "MIN";
    cell.counterAxisAlignItems = "CENTER";
    cell.paddingLeft = cellConfig.padding;
    cell.paddingRight = cellConfig.padding;
    cell.paddingTop = cellConfig.padding;
    cell.paddingBottom = cellConfig.padding;
    if (isHeader) {
      const bgVar = getVariableByName(headerConfig.bgVariable);
      if (bgVar) {
        bindFillToVariable(cell, bgVar.id);
      }
    } else if (isSelected) {
      const bgVar = getVariableByName(selectedRowConfig.bgVariable);
      if (bgVar) {
        bindFillToVariable(cell, bgVar.id);
      }
    } else {
      cell.fills = [];
    }
    const borderVar = getVariableByName(cellConfig.borderVariable);
    if (borderVar) {
      bindStrokeToVariable(cell, borderVar.id, cellConfig.borderWidth);
      cell.strokesIncludedInLayout = true;
      cell.strokeTopWeight = 0;
      cell.strokeLeftWeight = 0;
      cell.strokeRightWeight = 0;
      cell.strokeBottomWeight = cellConfig.borderWidth;
    }
    const fontSize = isHeader ? headerConfig.fontSize : bodyCellConfig.fontSize;
    const fontWeight = isHeader ? headerConfig.fontWeight : bodyCellConfig.fontWeight;
    const textVar = isHeader ? headerConfig.textVariable : bodyCellConfig.textVariable;
    const textNode = await createTextNode(text, fontSize, fontWeight);
    textNode.name = "Cell Text";
    const textVariable = getVariableByName(textVar);
    if (textVariable) {
      bindTextColorToVariable(textNode, textVariable.id);
    }
    cell.appendChild(textNode);
    return cell;
  }
  async function createTableHeaderRow(headers, columnWidths, checkboxWidth, checkboxChecked) {
    const row = figma.createFrame();
    row.name = "Header Row";
    row.layoutMode = "HORIZONTAL";
    row.primaryAxisAlignItems = "MIN";
    row.counterAxisAlignItems = "MIN";
    row.primaryAxisSizingMode = "AUTO";
    row.counterAxisSizingMode = "AUTO";
    row.itemSpacing = 0;
    row.fills = [];
    const checkboxCell = await createTableCheckboxCell(
      true,
      // isHeader
      false,
      // isSelected (header never selected)
      checkboxChecked,
      checkboxWidth
    );
    row.appendChild(checkboxCell);
    for (let i = 0; i < headers.length; i++) {
      const cell = await createTableCell(
        headers[i],
        true,
        // isHeader
        false,
        // isSelected
        columnWidths[i]
      );
      row.appendChild(cell);
    }
    return row;
  }
  async function createTableBodyRow(rowData, isSelected, columnWidths, checkboxWidth) {
    const row = figma.createFrame();
    row.name = "Body Row";
    row.layoutMode = "HORIZONTAL";
    row.primaryAxisAlignItems = "MIN";
    row.counterAxisAlignItems = "MIN";
    row.primaryAxisSizingMode = "AUTO";
    row.counterAxisSizingMode = "AUTO";
    row.itemSpacing = 0;
    row.fills = [];
    const checkboxCell = await createTableCheckboxCell(
      false,
      // isHeader
      isSelected,
      rowData.checked,
      checkboxWidth
    );
    row.appendChild(checkboxCell);
    for (let i = 0; i < rowData.cells.length; i++) {
      const cell = await createTableCell(
        rowData.cells[i],
        false,
        // isHeader
        isSelected,
        columnWidths[i]
      );
      row.appendChild(cell);
    }
    return row;
  }
  async function createTableComponent(config) {
    const completeConfig = getTableCompleteConfig(config);
    const { sampleData } = completeConfig;
    const component = figma.createComponent();
    component.name = getVariantName2(config);
    component.description = `Table with layout=${config.layout}, hasSelectedRow=${config.hasSelectedRow}`;
    component.layoutMode = "VERTICAL";
    component.primaryAxisAlignItems = "MIN";
    component.counterAxisAlignItems = "MIN";
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "AUTO";
    component.itemSpacing = 0;
    component.fills = [];
    component.cornerRadius = BORDER_RADIUS.lg;
    component.clipsContent = true;
    const outerBorderVar = getVariableByName(VAR_NAMES.color.line);
    if (outerBorderVar) {
      bindStrokeToVariable(
        component,
        outerBorderVar.id,
        FALLBACK_VALUES.strokeWeight
      );
    }
    const checkboxWidth = 40;
    const columnWidths = config.layout === "fixed" ? [100, 100, 100] : [120, 80, 80];
    const headerRow = await createTableHeaderRow(
      sampleData.headers,
      columnWidths,
      checkboxWidth,
      false
      // Header checkbox unchecked (not "select all" in this preview)
    );
    component.appendChild(headerRow);
    for (let i = 0; i < sampleData.rows.length; i++) {
      const isSelected = config.hasSelectedRow && i === 1;
      const rowData = {
        cells: sampleData.rows[i].cells,
        checked: isSelected
        // Checkbox checked when row is selected
      };
      const bodyRow = await createTableBodyRow(
        rowData,
        isSelected,
        columnWidths,
        checkboxWidth
      );
      if (i === sampleData.rows.length - 1) {
        for (const child of bodyRow.children) {
          if (child.type === "FRAME") {
            child.strokeBottomWeight = 0;
          }
        }
      }
      component.appendChild(bodyRow);
    }
    return component;
  }
  async function generateTableComponents(page, startY = 100) {
    figma.currentPage = page;
    const components = [];
    const rowLabels = [];
    const rowGap = GRID_LAYOUT.rowGap.spacious;
    const labelColumnWidth = GRID_LAYOUT.labelColumnWidth.wide;
    let currentY = 0;
    for (let i = 0; i < TABLE_CONFIGS.length; i++) {
      const config = TABLE_CONFIGS[i];
      const component = await createTableComponent(config);
      rowLabels.push({ y: currentY, text: getRowLabelText(config) });
      component.x = labelColumnWidth;
      component.y = currentY;
      currentY += component.height + rowGap;
      components.push(component);
    }
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "Table";
    componentSet.description = "Table component showing layout variants (auto/fixed) and row selection state. This is a simplified static preview of the Table component.";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height;
    const lightSection = createModeSection(page, "Table", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2
    );
    const darkSection = createModeSection(page, "Table", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING;
    for (const label of rowLabels) {
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + label.y + GRID_LAYOUT.labelVerticalOffset.lg
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (const component of components) {
      const instance = component.createInstance();
      instance.x = component.x + SECTION_PADDING + labelColumnWidth;
      instance.y = component.y + SECTION_PADDING;
      darkSection.frame.appendChild(instance);
    }
    for (const label of rowLabels) {
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + label.y + GRID_LAYOUT.labelVerticalOffset.lg
      );
      darkSection.frame.appendChild(labelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2;
    lightSection.frame.resize(totalWidth, totalHeight);
    darkSection.frame.resize(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logInfo(
      "\u2705 Generated Table ComponentSet with " + components.length + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }
  var TABLE_LAYOUT_VALUES = tableComponent.props.layout.values;
  var TABLE_VARIANT_VALUES = tableComponent.props.variant.values;

  // src/generators/tabs.ts
  var _a4;
  var tabsStyling = (_a4 = component_registry_default.components.Tabs) == null ? void 0 : _a4.styling;
  var FALLBACK_TABS_CONFIG = {
    /** Height of tabs container (h-8.5 = 8.5 * 4 = 34px) */
    containerHeight: theme_data_default.tailwind.spacing.scale["8"] + 2,
    // 32 + 2 = 34px (closest to h-8.5)
    /** Border radius for container (rounded-lg = 8px) */
    borderRadius: BORDER_RADIUS.lg,
    /** Horizontal padding inside container (px-px = 1px on each side) */
    containerPadding: theme_data_default.tailwind.spacing.scale["px"],
    // 1px
    /** Vertical margin on tabs (my-px = 1px) */
    tabVerticalMargin: theme_data_default.tailwind.spacing.scale["px"],
    // 1px
    /** Horizontal padding on tabs (px-2.5 = 10px) */
    tabHorizontalPadding: theme_data_default.tailwind.spacing.scale["2.5"],
    // 10px
    /** Tab text size (text-base from Tailwind = 16px, or Kumo = 14px) */
    tabFontSize: theme_data_default.tailwind.fontSize.base,
    // 16px (Tailwind default for tabs)
    /** Tab font weight (font-medium = 500) */
    tabFontWeight: FALLBACK_VALUES.fontWeight.medium
    // 500
  };
  function getTabsConfigFromRegistry() {
    var _a6, _b3, _c3, _d2, _e2, _f2, _g2, _h2, _i2, _j2, _k2, _l2, _m2, _n2;
    if (!tabsStyling) {
      return FALLBACK_TABS_CONFIG;
    }
    return {
      containerHeight: (_b3 = (_a6 = tabsStyling.container) == null ? void 0 : _a6.height) != null ? _b3 : FALLBACK_TABS_CONFIG.containerHeight,
      borderRadius: (_d2 = (_c3 = tabsStyling.container) == null ? void 0 : _c3.borderRadius) != null ? _d2 : FALLBACK_TABS_CONFIG.borderRadius,
      containerPadding: (_f2 = (_e2 = tabsStyling.container) == null ? void 0 : _e2.padding) != null ? _f2 : FALLBACK_TABS_CONFIG.containerPadding,
      tabVerticalMargin: (_h2 = (_g2 = tabsStyling.tab) == null ? void 0 : _g2.verticalMargin) != null ? _h2 : FALLBACK_TABS_CONFIG.tabVerticalMargin,
      tabHorizontalPadding: (_j2 = (_i2 = tabsStyling.tab) == null ? void 0 : _i2.paddingX) != null ? _j2 : FALLBACK_TABS_CONFIG.tabHorizontalPadding,
      tabFontSize: (_l2 = (_k2 = tabsStyling.tab) == null ? void 0 : _k2.fontSize) != null ? _l2 : FALLBACK_TABS_CONFIG.tabFontSize,
      tabFontWeight: (_n2 = (_m2 = tabsStyling.tab) == null ? void 0 : _m2.fontWeight) != null ? _n2 : FALLBACK_TABS_CONFIG.tabFontWeight
    };
  }
  var TABS_CONFIG = getTabsConfigFromRegistry();
  var DEFAULT_TABS = ["Tab 1", "Tab 2", "Tab 3"];
  async function createTabButton(label, isActive) {
    const button = figma.createFrame();
    button.name = isActive ? "Tab (active)" : "Tab";
    button.layoutMode = "HORIZONTAL";
    button.primaryAxisAlignItems = "CENTER";
    button.counterAxisAlignItems = "CENTER";
    button.primaryAxisSizingMode = "AUTO";
    button.counterAxisSizingMode = "FIXED";
    const buttonHeight = TABS_CONFIG.containerHeight - TABS_CONFIG.tabVerticalMargin * 2;
    button.resize(100, buttonHeight);
    button.paddingLeft = TABS_CONFIG.tabHorizontalPadding;
    button.paddingRight = TABS_CONFIG.tabHorizontalPadding;
    button.paddingTop = 0;
    button.paddingBottom = 0;
    button.cornerRadius = TABS_CONFIG.borderRadius;
    button.fills = [];
    const text = await createTextNode(
      label,
      TABS_CONFIG.tabFontSize,
      TABS_CONFIG.tabFontWeight
    );
    text.name = "Label";
    if (isActive) {
      const surfaceTextVar = getVariableByName(VAR_NAMES.text.default);
      if (surfaceTextVar) {
        bindTextColorToVariable(text, surfaceTextVar.id);
      }
    } else {
      const labelTextVar = getVariableByName(VAR_NAMES.text.strong);
      if (labelTextVar) {
        bindTextColorToVariable(text, labelTextVar.id);
      }
    }
    button.appendChild(text);
    return button;
  }
  function createTabIndicator(activeIndex, tabWidths) {
    const indicator = figma.createFrame();
    indicator.name = "Indicator";
    const indicatorHeight = TABS_CONFIG.containerHeight - TABS_CONFIG.tabVerticalMargin * 2;
    const indicatorWidth = tabWidths[activeIndex];
    let indicatorX = TABS_CONFIG.containerPadding;
    for (let i = 0; i < activeIndex; i++) {
      indicatorX = indicatorX + tabWidths[i];
    }
    const indicatorY = TABS_CONFIG.tabVerticalMargin;
    indicator.resize(indicatorWidth, indicatorHeight);
    indicator.x = indicatorX;
    indicator.y = indicatorY;
    indicator.cornerRadius = TABS_CONFIG.borderRadius;
    const surfaceElevatedVar = getVariableByName(VAR_NAMES.color.control);
    if (surfaceElevatedVar) {
      bindFillToVariable(indicator, surfaceElevatedVar.id);
    }
    const ringVar = getVariableByName(VAR_NAMES.color.elevated);
    if (ringVar) {
      bindStrokeToVariable(indicator, ringVar.id, 1);
    }
    indicator.effects = [
      {
        type: "DROP_SHADOW",
        color: { r: 0, g: 0, b: 0, a: SHADOWS.subtle.opacity },
        offset: { x: SHADOWS.subtle.offsetX, y: SHADOWS.subtle.offsetY },
        radius: SHADOWS.subtle.blur,
        spread: SHADOWS.subtle.spread,
        visible: true,
        blendMode: "NORMAL"
      }
    ];
    return indicator;
  }
  async function createTabsComponent(activeIndex) {
    const component = figma.createComponent();
    component.name = "active=" + DEFAULT_TABS[activeIndex];
    component.description = "Tabs navigation component. Active tab shows elevated white pill indicator with shadow. Tabs: Tab 1, Tab 2, Tab 3.";
    component.layoutMode = "HORIZONTAL";
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "FIXED";
    component.resize(100, TABS_CONFIG.containerHeight);
    component.itemSpacing = 0;
    component.paddingLeft = TABS_CONFIG.containerPadding;
    component.paddingRight = TABS_CONFIG.containerPadding;
    component.paddingTop = 0;
    component.paddingBottom = 0;
    component.cornerRadius = TABS_CONFIG.borderRadius;
    const tintVar = getVariableByName(VAR_NAMES.color.tint);
    if (tintVar) {
      bindFillToVariable(component, tintVar.id);
    }
    const tabButtons = [];
    const tabWidths = [];
    for (let i = 0; i < DEFAULT_TABS.length; i++) {
      const tab = DEFAULT_TABS[i];
      const isActive = i === activeIndex;
      const button = await createTabButton(tab, isActive);
      tabButtons.push(button);
      component.appendChild(button);
      tabWidths.push(button.width);
    }
    const indicator = createTabIndicator(activeIndex, tabWidths);
    component.insertChild(0, indicator);
    indicator.layoutPositioning = "ABSOLUTE";
    return component;
  }
  async function generateTabsComponents(page, startY) {
    if (startY === void 0) startY = 100;
    logStart("Tabs", "Y=" + startY);
    try {
      figma.currentPage = page;
      const components = [];
      const rowLabels = [];
      const labelColumnWidth = GRID_LAYOUT.labelColumnWidth.standard;
      const rowGap = GRID_LAYOUT.rowGap.compact;
      let currentY = 0;
      for (let i = 0; i < DEFAULT_TABS.length; i++) {
        const tab = DEFAULT_TABS[i];
        logProgress("Tabs", "Creating active=" + tab);
        const component = await createTabsComponent(i);
        component.x = labelColumnWidth;
        component.y = currentY;
        rowLabels.push({ y: currentY, text: "active=" + tab });
        components.push(component);
        currentY = currentY + TABS_CONFIG.containerHeight + rowGap;
      }
      logProgress("Tabs", "Combining as variants...");
      const componentSet = figma.combineAsVariants(components, page);
      componentSet.name = "Tabs";
      componentSet.description = "Tabs - Horizontal tab navigation. Shows active state with elevated pill indicator. Tabs: Tab 1, Tab 2, Tab 3.";
      componentSet.layoutMode = "NONE";
      const contentWidth = componentSet.width + labelColumnWidth;
      const contentHeight = componentSet.height;
      const lightSection = createModeSection(page, "Tabs", "light");
      lightSection.frame.resize(
        contentWidth + SECTION_PADDING * 2,
        contentHeight + SECTION_PADDING * 2
      );
      const darkSection = createModeSection(page, "Tabs", "dark");
      darkSection.frame.resize(
        contentWidth + SECTION_PADDING * 2,
        contentHeight + SECTION_PADDING * 2
      );
      lightSection.frame.appendChild(componentSet);
      componentSet.x = SECTION_PADDING + labelColumnWidth;
      componentSet.y = SECTION_PADDING;
      for (let li = 0; li < rowLabels.length; li++) {
        const label = rowLabels[li];
        const labelNode = await createRowLabel(
          label.text,
          SECTION_PADDING,
          SECTION_PADDING + label.y + GRID_LAYOUT.labelVerticalOffset.lg
          // Large offset to center vertically with tabs
        );
        lightSection.frame.appendChild(labelNode);
      }
      for (let k = 0; k < components.length; k++) {
        const origComp = components[k];
        const instance = origComp.createInstance();
        instance.x = SECTION_PADDING + labelColumnWidth;
        instance.y = origComp.y + SECTION_PADDING;
        darkSection.frame.appendChild(instance);
      }
      for (let di = 0; di < rowLabels.length; di++) {
        const darkLabel = rowLabels[di];
        const darkLabelNode = await createRowLabel(
          darkLabel.text,
          SECTION_PADDING,
          SECTION_PADDING + darkLabel.y + GRID_LAYOUT.labelVerticalOffset.lg
        );
        darkSection.frame.appendChild(darkLabelNode);
      }
      const totalWidth = contentWidth + SECTION_PADDING * 2;
      const totalHeight = contentHeight + SECTION_PADDING * 2;
      lightSection.frame.resize(totalWidth, totalHeight);
      darkSection.frame.resize(totalWidth, totalHeight);
      lightSection.frame.x = SECTION_LAYOUT.startX;
      lightSection.frame.y = startY;
      darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
      darkSection.frame.y = startY;
      logComplete(
        "Generated Tabs ComponentSet with " + DEFAULT_TABS.length + " variants (light + dark)"
      );
      return startY + totalHeight + SECTION_GAP;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      const errorStack = error instanceof Error ? error.stack : "";
      console.error("Tabs generation failed: " + errorMessage);
      console.error("Stack: " + errorStack);
      throw error;
    }
  }

  // src/generators/text.ts
  var textProps = component_registry_default.components.Text.props;
  var variantProp11 = textProps.variant;
  var sizeProp11 = textProps.size;
  var TEXT_BASE_CLASS = "text-kumo-default";
  var HEADING_VARIANT = "heading";
  var COPY_VARIANTS = ["body", "secondary", "success", "error"];
  var MONO_VARIANTS = ["mono", "mono-secondary"];
  function isHeadingVariant(variant) {
    return variant === HEADING_VARIANT;
  }
  function isCopyVariant(variant) {
    return COPY_VARIANTS.includes(variant);
  }
  function isMonoVariant(variant) {
    return MONO_VARIANTS.includes(variant);
  }
  function getPlaceholderText3(variant) {
    if (variant.startsWith("heading")) {
      return variant.charAt(0).toUpperCase() + variant.slice(1).replace(/(\d)/, " $1");
    }
    if (isMonoVariant(variant)) {
      return "const code = true;";
    }
    return "Text content";
  }
  async function createTextComponent(variant, size) {
    const variantClasses = variantProp11.classes[variant] || "";
    const variantDesc = variantProp11.descriptions[variant] || "";
    let effectiveSizeClasses = "";
    let sizeDesc = "";
    if (isHeadingVariant(variant)) {
      if (size === "lg") {
        effectiveSizeClasses = "text-xl";
        sizeDesc = "Large heading text";
      } else {
        sizeDesc = "Default heading text";
      }
    } else if (isCopyVariant(variant) && size) {
      effectiveSizeClasses = sizeProp11.classes[size] || "";
      sizeDesc = sizeProp11.descriptions[size] || "";
    } else if (isMonoVariant(variant)) {
      if (size === "lg") {
        effectiveSizeClasses = sizeProp11.classes["base"] || "";
        sizeDesc = "Large text (optically adjusted to base)";
      } else {
        effectiveSizeClasses = sizeProp11.classes["sm"] || "";
        sizeDesc = "Default text (optically adjusted to small)";
      }
    }
    const combinedClasses = `${TEXT_BASE_CLASS} ${variantClasses} ${effectiveSizeClasses}`.trim();
    const styles = parseTailwindClasses(combinedClasses);
    const component = figma.createComponent();
    if (size) {
      component.name = "variant=" + variant + ", size=" + size;
      component.description = variantDesc + ". " + sizeDesc;
    } else {
      component.name = "variant=" + variant;
      component.description = variantDesc;
    }
    component.layoutMode = "HORIZONTAL";
    component.primaryAxisAlignItems = "MIN";
    component.counterAxisAlignItems = "MIN";
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "AUTO";
    component.fills = [];
    let fontWeight = 400;
    if (variantClasses.includes("font-semibold")) {
      fontWeight = 600;
    } else if (variantClasses.includes("font-medium")) {
      fontWeight = 500;
    }
    const fontSize = styles.fontSize || FALLBACK_VALUES.fontSize;
    const textNode = await createTextNode(
      getPlaceholderText3(variant),
      fontSize,
      fontWeight
    );
    textNode.name = "Text";
    if (styles.textVariable) {
      const textVar = getVariableByName(styles.textVariable);
      if (textVar) {
        bindTextColorToVariable(textNode, textVar.id);
      }
    } else {
      const surfaceVar = getVariableByName(VAR_NAMES.text.default);
      if (surfaceVar) {
        bindTextColorToVariable(textNode, surfaceVar.id);
      }
    }
    component.appendChild(textNode);
    return component;
  }
  async function generateTextComponents(page, startY) {
    if (startY === void 0) startY = 100;
    figma.currentPage = page;
    const variants = variantProp11.values;
    const sizes = sizeProp11.values;
    const components = [];
    const rowLabels = [];
    let columnHeaders = [];
    let columnHeadersRecorded = false;
    const componentGap = GRID_LAYOUT.componentGapX.standard;
    const rowHeight = GRID_LAYOUT.rowGap.standard;
    const headerRowHeight = GRID_LAYOUT.headerRowHeight;
    const labelColumnWidth = GRID_LAYOUT.labelColumnWidth.standard;
    let currentRow = 0;
    for (let i = 0; i < variants.length; i++) {
      const variant = variants[i];
      rowLabels.push({
        y: currentRow * rowHeight + headerRowHeight,
        text: "variant=" + variant
      });
      if (isHeadingVariant(variant)) {
        let currentX = labelColumnWidth;
        const defaultComponent = await createTextComponent(variant, null);
        defaultComponent.x = currentX;
        defaultComponent.y = currentRow * rowHeight + headerRowHeight;
        currentX = currentX + defaultComponent.width + componentGap;
        components.push(defaultComponent);
        const lgComponent = await createTextComponent(variant, "lg");
        lgComponent.x = currentX;
        lgComponent.y = currentRow * rowHeight + headerRowHeight;
        components.push(lgComponent);
        currentRow++;
      } else if (isCopyVariant(variant)) {
        let currentX = labelColumnWidth;
        for (let j = 0; j < sizes.length; j++) {
          const component = await createTextComponent(variant, sizes[j]);
          component.x = currentX;
          component.y = currentRow * rowHeight + headerRowHeight;
          if (!columnHeadersRecorded) {
            columnHeaders.push({ x: currentX, text: "size=" + sizes[j] });
          }
          currentX = currentX + component.width + componentGap;
          components.push(component);
        }
        if (!columnHeadersRecorded) {
          columnHeadersRecorded = true;
        }
        currentRow++;
      } else if (isMonoVariant(variant)) {
        let currentX = labelColumnWidth;
        const defaultComponent = await createTextComponent(variant, null);
        defaultComponent.x = currentX;
        defaultComponent.y = currentRow * rowHeight + headerRowHeight;
        currentX = currentX + defaultComponent.width + componentGap;
        components.push(defaultComponent);
        const lgComponent = await createTextComponent(variant, "lg");
        lgComponent.x = currentX;
        lgComponent.y = currentRow * rowHeight + headerRowHeight;
        components.push(lgComponent);
        currentRow++;
      } else {
        const component = await createTextComponent(variant, null);
        component.x = labelColumnWidth;
        component.y = currentRow * rowHeight + headerRowHeight;
        components.push(component);
        currentRow++;
      }
    }
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "Text";
    componentSet.description = "Text component with variant and size properties for typography";
    componentSet.layoutMode = "NONE";
    const contentWidth = componentSet.width + labelColumnWidth;
    const contentHeight = componentSet.height + headerRowHeight;
    const lightSection = createModeSection(page, "Text", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2
    );
    const darkSection = createModeSection(page, "Text", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING + labelColumnWidth;
    componentSet.y = SECTION_PADDING + headerRowHeight;
    await createColumnHeaders(
      columnHeaders.map((h) => ({ x: h.x + SECTION_PADDING, text: h.text })),
      SECTION_PADDING,
      lightSection.frame
    );
    for (const label of rowLabels) {
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + label.y + GRID_LAYOUT.labelVerticalOffset.md
        // +8 to vertically center with text
      );
      lightSection.frame.appendChild(labelNode);
    }
    for (const component of components) {
      const instance = component.createInstance();
      instance.x = component.x + SECTION_PADDING + labelColumnWidth;
      instance.y = component.y + SECTION_PADDING + headerRowHeight;
      darkSection.frame.appendChild(instance);
    }
    await createColumnHeaders(
      columnHeaders.map((h) => ({ x: h.x + SECTION_PADDING, text: h.text })),
      SECTION_PADDING,
      darkSection.frame
    );
    for (const label of rowLabels) {
      const labelNode = await createRowLabel(
        label.text,
        SECTION_PADDING,
        SECTION_PADDING + label.y + GRID_LAYOUT.labelVerticalOffset.md
      );
      darkSection.frame.appendChild(labelNode);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2;
    lightSection.frame.resize(totalWidth, totalHeight);
    darkSection.frame.resize(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logComplete(
      "\u2705 Generated Text ComponentSet with " + components.length + " variants (light + dark)"
    );
    return startY + totalHeight + SECTION_GAP;
  }
  var TEXT_VARIANTS_EXPORT = variantProp11.values;
  var TEXT_SIZES_EXPORT = sizeProp11.values;

  // src/generators/toast.ts
  var _a5;
  var toastStyling = (_a5 = component_registry_default.components.Toasty) == null ? void 0 : _a5.styling;
  var FALLBACK_TOAST_CONFIG = {
    // FIGMA-SPECIFIC: Fixed width for Figma canvas rendering
    // React component uses sm:w-[300px] which is viewport-responsive
    // This is intentionally hardcoded as there's no Tailwind token for arbitrary values
    width: 300,
    titleFontSize: theme_data_default.tailwind.fontSize.base,
    // text-base = 16px
    titleFontWeight: FALLBACK_VALUES.fontWeight.medium,
    // font-medium = 500
    // COMPONENT-SPECIFIC: text-[0.925rem] = ~14.8px is a custom arbitrary value in toast.tsx
    // Using 15px as closest integer approximation (0.925 * 16 = 14.8)
    // This cannot be derived from Tailwind tokens as it's an arbitrary value
    descriptionFontSize: 15,
    descriptionFontWeight: FALLBACK_VALUES.fontWeight.normal,
    // font-normal = 400
    closeButtonSize: theme_data_default.tailwind.spacing.scale["5"],
    // h-5 w-5 = 20px
    closeButtonIconSize: theme_data_default.tailwind.spacing.scale["4"]
    // size-4 = 16px
  };
  function getToastConfigFromRegistry() {
    var _a6, _b3, _c3, _d2, _e2, _f2, _g2, _h2, _i2, _j2, _k2, _l2, _m2, _n2;
    if (!toastStyling) {
      return FALLBACK_TOAST_CONFIG;
    }
    return {
      width: (_b3 = (_a6 = toastStyling.container) == null ? void 0 : _a6.width) != null ? _b3 : FALLBACK_TOAST_CONFIG.width,
      titleFontSize: (_d2 = (_c3 = toastStyling.title) == null ? void 0 : _c3.fontSize) != null ? _d2 : FALLBACK_TOAST_CONFIG.titleFontSize,
      titleFontWeight: (_f2 = (_e2 = toastStyling.title) == null ? void 0 : _e2.fontWeight) != null ? _f2 : FALLBACK_TOAST_CONFIG.titleFontWeight,
      descriptionFontSize: (_h2 = (_g2 = toastStyling.description) == null ? void 0 : _g2.fontSize) != null ? _h2 : FALLBACK_TOAST_CONFIG.descriptionFontSize,
      descriptionFontWeight: (_j2 = (_i2 = toastStyling.description) == null ? void 0 : _i2.fontWeight) != null ? _j2 : FALLBACK_TOAST_CONFIG.descriptionFontWeight,
      closeButtonSize: (_l2 = (_k2 = toastStyling.closeButton) == null ? void 0 : _k2.size) != null ? _l2 : FALLBACK_TOAST_CONFIG.closeButtonSize,
      closeButtonIconSize: (_n2 = (_m2 = toastStyling.closeButton) == null ? void 0 : _m2.iconSize) != null ? _n2 : FALLBACK_TOAST_CONFIG.closeButtonIconSize
    };
  }
  var TOAST_CONFIG = getToastConfigFromRegistry();
  var TOAST_WIDTH = TOAST_CONFIG.width;
  async function createToastComponent() {
    const component = figma.createComponent();
    component.name = "Toast";
    component.description = "Toast notification component for transient messages";
    component.layoutMode = "VERTICAL";
    component.primaryAxisSizingMode = "AUTO";
    component.counterAxisSizingMode = "FIXED";
    component.resize(TOAST_WIDTH, 100);
    component.itemSpacing = SPACING.xs;
    component.paddingLeft = theme_data_default.tailwind.spacing.scale["4"];
    component.paddingRight = theme_data_default.tailwind.spacing.scale["4"];
    component.paddingTop = theme_data_default.tailwind.spacing.scale["3"];
    component.paddingBottom = theme_data_default.tailwind.spacing.scale["3"];
    component.cornerRadius = BORDER_RADIUS.lg;
    const bgVar = getVariableByName(VAR_NAMES.color.control);
    if (bgVar) {
      bindFillToVariable(component, bgVar.id);
    }
    const borderVar = getVariableByName(VAR_NAMES.color.fill);
    if (borderVar) {
      bindStrokeToVariable(component, borderVar.id, 1);
    }
    component.effects = [
      {
        type: "DROP_SHADOW",
        color: { r: 0, g: 0, b: 0, a: SHADOWS.lg.primary.opacity },
        offset: { x: SHADOWS.lg.primary.offsetX, y: SHADOWS.lg.primary.offsetY },
        radius: SHADOWS.lg.primary.blur,
        spread: SHADOWS.lg.primary.spread,
        visible: true,
        blendMode: "NORMAL"
      },
      {
        type: "DROP_SHADOW",
        color: { r: 0, g: 0, b: 0, a: SHADOWS.lg.secondary.opacity },
        offset: {
          x: SHADOWS.lg.secondary.offsetX,
          y: SHADOWS.lg.secondary.offsetY
        },
        radius: SHADOWS.lg.secondary.blur,
        spread: SHADOWS.lg.secondary.spread,
        visible: true,
        blendMode: "NORMAL"
      }
    ];
    const header = figma.createFrame();
    header.name = "Header";
    header.layoutMode = "HORIZONTAL";
    header.primaryAxisAlignItems = "SPACE_BETWEEN";
    header.counterAxisAlignItems = "CENTER";
    header.primaryAxisSizingMode = "FIXED";
    header.counterAxisSizingMode = "AUTO";
    header.resize(TOAST_WIDTH - 32, 20);
    header.layoutAlign = "STRETCH";
    header.fills = [];
    header.itemSpacing = SPACING.base;
    const title = await createTextNode(
      "Toast created",
      TOAST_CONFIG.titleFontSize,
      TOAST_CONFIG.titleFontWeight
    );
    title.name = "Title";
    title.textAutoResize = "WIDTH_AND_HEIGHT";
    title.layoutGrow = 1;
    const titleVar = getVariableByName(VAR_NAMES.text.default);
    if (titleVar) {
      bindTextColorToVariable(title, titleVar.id);
    }
    header.appendChild(title);
    const closeButton = figma.createFrame();
    closeButton.name = "Close Button";
    closeButton.layoutMode = "HORIZONTAL";
    closeButton.primaryAxisAlignItems = "CENTER";
    closeButton.counterAxisAlignItems = "CENTER";
    closeButton.resize(
      TOAST_CONFIG.closeButtonSize,
      TOAST_CONFIG.closeButtonSize
    );
    closeButton.cornerRadius = BORDER_RADIUS.sm;
    closeButton.fills = [];
    const closeIconName = "ph-x";
    const closeIcon = getButtonIcon(closeIconName, "sm");
    closeIcon.name = "Icon";
    bindIconColor(closeIcon, "text-kumo-subtle");
    closeButton.appendChild(closeIcon);
    header.appendChild(closeButton);
    component.appendChild(header);
    const description = await createTextNode(
      "This is a toast notification.",
      TOAST_CONFIG.descriptionFontSize,
      TOAST_CONFIG.descriptionFontWeight
    );
    description.name = "Description";
    description.textAutoResize = "HEIGHT";
    description.layoutAlign = "STRETCH";
    description.resize(TOAST_WIDTH - 32, description.height);
    const descVar = getVariableByName(VAR_NAMES.text.subtle);
    if (descVar) {
      bindTextColorToVariable(description, descVar.id);
    }
    component.appendChild(description);
    return component;
  }
  async function generateToastComponents(page, startY) {
    if (startY === void 0) startY = 100;
    figma.currentPage = page;
    const components = [];
    const component = await createToastComponent();
    component.x = 0;
    component.y = 0;
    components.push(component);
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "Toast";
    componentSet.description = "Toast notification component. Use for transient messages, confirmations, and alerts.";
    componentSet.layoutMode = "NONE";
    const contentWidth = componentSet.width;
    const contentHeight = componentSet.height;
    const lightSection = createModeSection(page, "Toast", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2
    );
    const darkSection = createModeSection(page, "Toast", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING;
    componentSet.y = SECTION_PADDING;
    for (let k = 0; k < components.length; k++) {
      const origComp = components[k];
      const instance = origComp.createInstance();
      instance.x = origComp.x + SECTION_PADDING;
      instance.y = origComp.y + SECTION_PADDING;
      darkSection.frame.appendChild(instance);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2;
    lightSection.frame.resize(totalWidth, totalHeight);
    darkSection.frame.resize(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logComplete("Generated Toast ComponentSet (light + dark)");
    return startY + totalHeight + SECTION_GAP;
  }

  // src/generators/tooltip.ts
  var ARROW_WIDTH = 20;
  var ARROW_HEIGHT = 10;
  var tooltipComponent = component_registry_default.components.Tooltip;
  var TOOLTIP_TEXT_SIZE = FONT_SIZE.sm;
  var TOOLTIP_TEXT_WEIGHT = FALLBACK_VALUES.fontWeight.normal;
  function createTooltipArrow() {
    const svgString = `<svg width="20" height="10" viewBox="0 0 20 10" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M10.3356 7.39793L15.1924 3.02682C15.9269 2.36577 16.8801 2 17.8683 2H20V0H0V2H1.46507C2.45324 2 3.40643 2.36577 4.14093 3.02682L8.99772 7.39793C9.37801 7.7402 9.95534 7.74021 10.3356 7.39793Z"
      fill="#FFFFFF"
    />
    <path
      d="M11.0046 8.14124C10.244 8.82575 9.08939 8.82578 8.32871 8.14122L3.47192 3.77011C2.92105 3.27432 2.20615 2.99999 1.46507 2.99999L4.10999 3L8.99772 7.39793C9.37801 7.7402 9.95534 7.7402 10.3356 7.39793L15.2227 3L17.8683 2.99999C17.1272 2.99999 16.4123 3.27432 15.8614 3.77011L11.0046 8.14124Z"
      fill="#808080"
    />
    <path
      d="M9.66673 6.65461L14.5235 2.28352C15.4416 1.45721 16.6331 1 17.8683 1H20V2H17.8683C16.8801 2 15.9269 2.36577 15.1924 3.02682L10.3356 7.39793C9.95534 7.74021 9.37801 7.7402 8.99772 7.39793L4.14093 3.02682C3.40643 2.36577 2.45324 2 1.46507 2H0V1H1.46507C2.70023 1 3.89172 1.45722 4.80987 2.28352L9.66673 6.65461Z"
      fill="#CCCCCC"
    />
  </svg>`;
    const svgNode = figma.createNodeFromSvg(svgString);
    svgNode.name = "Arrow";
    const children = svgNode.children;
    if (children.length >= 3) {
      const arrowFill = children[0];
      if (arrowFill.type === "VECTOR") {
        arrowFill.name = "Arrow Fill";
        const bgVar = getVariableByName(VAR_NAMES.color.base);
        if (bgVar) {
          const variable = figma.variables.getVariableById(bgVar.id);
          if (variable) {
            let fill = {
              type: "SOLID",
              color: COLORS.fallbackWhite
            };
            fill = figma.variables.setBoundVariableForPaint(
              fill,
              "color",
              variable
            );
            arrowFill.fills = [fill];
          }
        }
      }
      const arrowEdge = children[1];
      if (arrowEdge.type === "VECTOR") {
        arrowEdge.name = "Arrow Edge";
        const arrowEdgeVar = getVariableByName(VAR_NAMES.color.arrowEdge);
        if (arrowEdgeVar) {
          const variable = figma.variables.getVariableById(arrowEdgeVar.id);
          if (variable) {
            let fill = {
              type: "SOLID",
              color: COLORS.placeholder
            };
            fill = figma.variables.setBoundVariableForPaint(
              fill,
              "color",
              variable
            );
            arrowEdge.fills = [fill];
          }
        }
      }
      const arrowStroke = children[2];
      if (arrowStroke.type === "VECTOR") {
        arrowStroke.name = "Arrow Stroke";
        const arrowStrokeVar = getVariableByName(VAR_NAMES.color.arrowStroke);
        if (arrowStrokeVar) {
          const variable = figma.variables.getVariableById(arrowStrokeVar.id);
          if (variable) {
            let fill = {
              type: "SOLID",
              color: COLORS.borderGray
            };
            fill = figma.variables.setBoundVariableForPaint(
              fill,
              "color",
              variable
            );
            arrowStroke.fills = [fill];
          }
        }
      }
    }
    return svgNode;
  }
  async function createTooltipComponent() {
    const component = figma.createComponent();
    component.name = "Tooltip";
    component.description = "Tooltip popup component for contextual help";
    component.layoutMode = "NONE";
    component.fills = [];
    const tooltipBox = figma.createFrame();
    tooltipBox.name = "Tooltip Box";
    tooltipBox.layoutMode = "VERTICAL";
    tooltipBox.primaryAxisSizingMode = "AUTO";
    tooltipBox.counterAxisSizingMode = "AUTO";
    tooltipBox.paddingLeft = theme_data_default.tailwind.spacing.scale["2.5"];
    tooltipBox.paddingRight = theme_data_default.tailwind.spacing.scale["2.5"];
    tooltipBox.paddingTop = theme_data_default.tailwind.spacing.scale["1.5"];
    tooltipBox.paddingBottom = theme_data_default.tailwind.spacing.scale["1.5"];
    tooltipBox.cornerRadius = BORDER_RADIUS.md;
    tooltipBox.x = 0;
    tooltipBox.y = 0;
    const bgVar = getVariableByName(VAR_NAMES.color.base);
    if (bgVar) {
      bindFillToVariable(tooltipBox, bgVar.id);
    }
    const outlineVar = getVariableByName(VAR_NAMES.color.fill);
    if (outlineVar) {
      bindStrokeToVariable(tooltipBox, outlineVar.id, 1, "OUTSIDE");
    }
    const text = await createTextNode(
      "Tooltip text",
      FONT_SIZE.sm,
      FALLBACK_VALUES.fontWeight.normal
    );
    text.name = "Text";
    text.textAutoResize = "WIDTH_AND_HEIGHT";
    const textVar = getVariableByName(VAR_NAMES.text.default);
    if (textVar) {
      bindTextColorToVariable(text, textVar.id);
    }
    tooltipBox.appendChild(text);
    component.appendChild(tooltipBox);
    const arrow = createTooltipArrow();
    arrow.x = (tooltipBox.width - ARROW_WIDTH) / 2;
    arrow.y = tooltipBox.height;
    component.appendChild(arrow);
    component.resize(tooltipBox.width, tooltipBox.height + ARROW_HEIGHT);
    return component;
  }
  async function generateTooltipComponents(page, startY) {
    if (startY === void 0) startY = 100;
    figma.currentPage = page;
    const components = [];
    const component = await createTooltipComponent();
    component.x = 0;
    component.y = 0;
    components.push(component);
    const componentSet = figma.combineAsVariants(components, page);
    componentSet.name = "Tooltip";
    componentSet.description = "Tooltip popup component. Use for contextual help and additional information on hover.";
    componentSet.layoutMode = "NONE";
    const contentWidth = componentSet.width;
    const contentHeight = componentSet.height;
    const lightSection = createModeSection(page, "Tooltip", "light");
    lightSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2
    );
    const darkSection = createModeSection(page, "Tooltip", "dark");
    darkSection.frame.resize(
      contentWidth + SECTION_PADDING * 2,
      contentHeight + SECTION_PADDING * 2
    );
    lightSection.frame.appendChild(componentSet);
    componentSet.x = SECTION_PADDING;
    componentSet.y = SECTION_PADDING;
    for (let k = 0; k < components.length; k++) {
      const origComp = components[k];
      const instance = origComp.createInstance();
      instance.x = origComp.x + SECTION_PADDING;
      instance.y = origComp.y + SECTION_PADDING;
      darkSection.frame.appendChild(instance);
    }
    const totalWidth = contentWidth + SECTION_PADDING * 2;
    const totalHeight = contentHeight + SECTION_PADDING * 2;
    lightSection.frame.resize(totalWidth, totalHeight);
    darkSection.frame.resize(totalWidth, totalHeight);
    lightSection.frame.x = SECTION_LAYOUT.startX;
    lightSection.frame.y = startY;
    darkSection.frame.x = lightSection.frame.x + totalWidth + SECTION_LAYOUT.modeGap;
    darkSection.frame.y = startY;
    logComplete("Generated Tooltip ComponentSet (light + dark)");
    return startY + totalHeight + SECTION_GAP;
  }

  // src/code.ts
  figma.showUI(__html__, { width: 320, height: 220 });
  var UI_KIT_PAGE_NAME = "ui kit";
  function prepareUiKitPage() {
    const existing = figma.root.children.find(
      (page2) => page2.name.trim().toLowerCase() === UI_KIT_PAGE_NAME
    );
    if (existing && existing.children.length > 0) {
      throw new Error(
        'The "ui kit" page already has content. Rename or remove that page first.'
      );
    }
    if (existing) return existing;
    const page = figma.createPage();
    page.name = UI_KIT_PAGE_NAME;
    return page;
  }
  var START_Y = 100;
  figma.ui.onmessage = async (msg) => {
    if (msg.type === "generate") {
      try {
        figma.notify("Starting Kumo UI Kit generation...");
        const uiKitPage = prepareUiKitPage();
        await figma.setCurrentPageAsync(uiKitPage);
        logInfo("\u{1F3A8} Syncing color variables...");
        initializeColorVariables();
        let nextY = START_Y;
        const GENERATORS = [
          {
            name: "Badge",
            execute: async (_page, y) => {
              const result = await generateBadgeComponents(y);
              return { nextY: result };
            }
          },
          {
            name: "Banner",
            execute: async (_page, y) => {
              const result = await generateBannerComponents(y);
              return { nextY: result };
            }
          },
          {
            name: "Breadcrumbs",
            execute: async (_page, y) => {
              const result = await generateBreadcrumbsComponents(y);
              return { nextY: result };
            }
          },
          {
            name: "Button",
            execute: async (page, y) => {
              const result = await generateButtonComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "Checkbox",
            execute: async (page, y) => {
              const result = await generateCheckboxComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "ClipboardText",
            execute: async (_page, y) => {
              const result = await generateClipboardTextComponents(y);
              return { nextY: result };
            }
          },
          {
            name: "Code",
            execute: async (page, y) => {
              const result = await generateCodeComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "CodeBlock",
            execute: async (page, y) => {
              const result = await generateCodeBlockComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "Collapsible",
            execute: async (_page, y) => {
              const result = await generateCollapsibleComponents(y);
              return { nextY: result };
            }
          },
          {
            name: "Combobox",
            execute: async (_page, y) => {
              const result = await generateComboboxComponents(y);
              return { nextY: result };
            }
          },
          {
            name: "CommandPalette",
            execute: async (page, y) => {
              const result = await generateCommandPaletteComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "DateRangePicker",
            execute: async (page, y) => {
              const result = await generateDateRangePickerComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "Dialog",
            execute: async (page, y) => {
              const result = await generateDialogComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "Dropdown",
            execute: async (page, y) => {
              const result = await generateDropdownComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "Empty",
            execute: async (_page, y) => {
              const result = await generateEmptyComponents(y);
              return { nextY: result };
            }
          },
          {
            name: "Input",
            execute: async (page, y) => {
              const result = await generateInputComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "InputArea",
            execute: async (page, y) => {
              const result = await generateInputAreaComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "Label",
            execute: async (page, y) => {
              const result = await generateLabelComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "LayerCard",
            execute: async (page, y) => {
              const result = await generateLayerCardComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "Link",
            execute: async (page, y) => {
              const result = await generateLinkComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "LinkButton",
            execute: async (page, y) => {
              const result = await generateLinkButtonComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "Loader",
            execute: async (page, y) => {
              const result = await generateLoaderComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "MenuBar",
            execute: async (page, y) => {
              const result = await generateMenuBarComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "Meter",
            execute: async (_page, y) => {
              const result = await generateMeterComponents(y);
              return { nextY: result };
            }
          },
          {
            name: "Pagination",
            execute: async (_page, y) => {
              const result = await generatePaginationComponents(y);
              return { nextY: result };
            }
          },
          {
            name: "Radio",
            execute: async (page, y) => {
              const result = await generateRadioComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "Radio.Group",
            execute: async (page, y) => {
              const result = await generateRadioGroupComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "RefreshButton",
            execute: async (page, y) => {
              const result = await generateRefreshButtonComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "Select",
            execute: async (page, y) => {
              const result = await generateSelectComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "SensitiveInput",
            execute: async (page, y) => {
              const result = await generateSensitiveInputComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "Surface",
            execute: async (page, y) => {
              const result = await generateSurfaceComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "Switch",
            execute: async (page, y) => {
              const result = await generateSwitchComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "Switch.Group",
            execute: async (page, y) => {
              const result = await generateSwitchGroupComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "Table",
            execute: async (page, y) => {
              const result = await generateTableComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "Tabs",
            execute: async (page, y) => {
              const result = await generateTabsComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "Text",
            execute: async (page, y) => {
              const result = await generateTextComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "Toast",
            execute: async (page, y) => {
              const result = await generateToastComponents(page, y);
              return { nextY: result };
            }
          },
          {
            name: "Tooltip",
            execute: async (page, y) => {
              const result = await generateTooltipComponents(page, y);
              return { nextY: result };
            }
          }
        ];
        const sortedGenerators = [...GENERATORS].sort((a, b) => {
          if (a.priority && !b.priority) return -1;
          if (!a.priority && b.priority) return 1;
          return a.name.localeCompare(b.name);
        });
        const TOTAL_COMPONENTS = sortedGenerators.length;
        for (let i = 0; i < sortedGenerators.length; i++) {
          const generator = sortedGenerators[i];
          const componentIndex = i + 1;
          figma.notify(
            `Generating ${generator.name} (${componentIndex}/${TOTAL_COMPONENTS})...`
          );
          const result = await generator.execute(uiKitPage, nextY);
          if (result && result.nextY !== void 0) {
            nextY = result.nextY;
          }
        }
        figma.notify("\u2705 Generation complete!", { timeout: 3e3 });
        figma.closePlugin(
          `Generation complete - created ${TOTAL_COMPONENTS} component types with light + dark modes`
        );
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        logError("Generation error:", error);
        let errorNotification = `Error: ${message}`;
        if (message.includes("kumo-colors") || message.includes("collection")) {
          errorNotification = "Missing kumo-colors collection. Run token sync first: npx tsx sync-tokens-to-figma.ts";
          logError(
            "Kumo semantic color tokens not found. Please sync tokens from CSS to Figma variables."
          );
        } else if (message.includes("font") || message.includes("Inter")) {
          errorNotification = "Missing Inter font. Please install the Inter font family and restart Figma.";
          logError(
            "Inter font family not available. Install from https://rsms.me/inter/"
          );
        } else {
          logError(
            `Generation failed during component creation. Partial state may exist on Components page.`
          );
        }
        figma.notify(errorNotification, { error: true, timeout: 5e3 });
        figma.closePlugin();
      }
    }
    if (msg.type === "cancel") {
      figma.closePlugin();
    }
  };
})();
