/**
 * @name JumpToTop
 * @author SnappyCreeper
 * @description Adds a button to the channel header allowing you to jump to first message in a channel. (Original by Huderon)
 * @version 1.0.6
 * @authorId 1031925360239058974
 * @source https://github.com/snappycreeper/BetterDiscordPlugins/tree/main/JumpToTop
 * @updateurl https://raw.githubusercontent.com/snappycreeper/BetterDiscordPlugins/main/JumpToTop/JumpToTop.plugin.js
 */

"use strict";

var IconWrapperClasses = BdApi.Webpack.getByKeys("iconWrapper", "clickable");

var Tooltip = BdApi.Components?.Tooltip;
var transitionTo = BdApi.Webpack.getByStrings("transitionTo - Transitioning to", {searchExports: true});

var SelectedChannelStore = BdApi.Webpack.getByKeys("getChannelId", "getVoiceChannelId");
var SelectedGuildStore = BdApi.Webpack.getByKeys("getGuildId", "getLastSelectedGuildId");

function ToolbarComponent() {
  const [hovered, setHovered] = BdApi.React.useState(false);
  const wrapperClass = IconWrapperClasses?.iconWrapper ?? "";
  const clickableClass = IconWrapperClasses?.clickable ?? "";

  return BdApi.React.createElement(Tooltip, {text: "Jump To Top"}, ({onMouseEnter, onMouseLeave}) =>
    BdApi.React.createElement(
      "div",
      {
        className: [wrapperClass, clickableClass].filter(Boolean).join(" "),
        onMouseEnter: (e) => {
          setHovered(true);
          onMouseEnter?.(e);
        },
        onMouseLeave: (e) => {
          setHovered(false);
          onMouseLeave?.(e);
        },
        onClick: () => {
          const guildId = SelectedGuildStore.getGuildId();
          const channelId = SelectedChannelStore.getChannelId();

          if (!channelId) return;

          if (guildId) {
            transitionTo(`/channels/${guildId}/${channelId}/0`);
          } else {
            transitionTo(`/channels/@me/${channelId}/0`);
          }
        },
        style: {
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "none",
          backgroundColor: "transparent",
          width: "auto",
          height: "auto",
        },
      },
      BdApi.React.createElement(
        "svg",
        {
          "aria-hidden": "true",
          "role": "img",
          "width": "20",
          "height": "20",
          "fill": "none",
          "viewBox": "0 0 24 24",
          "style": {
            display: "block",
            width: "20px",
            height: "20px",
            background: "none",
            backgroundColor: "transparent",
            color: hovered ? "#f2f3f5" : "#80848e",
            transition: "color 0.15s ease",
          },
        },
        BdApi.React.createElement("path", {
          fill: "currentColor",
          d: "M 13.175373,22.074627 V 10.152985 l 3.69403,3.69403 c 0.335821,0.503731 1.175373,0.503731 1.511194,0.16791 0.503731,-0.335821 0.503731,-1.175373 0.16791,-1.511194 0,0 0,0 -0.16791,-0.16791 L 12.839552,6.6268657 c -0.503731,-0.5037314 -1.175373,-0.5037314 -1.511194,0 L 5.619403,12.335821 c -0.3358209,0.503731 -0.3358209,1.175373 0.1679104,1.511194 0.3358209,0.335821 1.0074627,0.335821 1.5111941,0 l 3.6940295,-3.69403 v 11.921642 c 0,0.671642 0.503732,1.175373 1.175373,1.175373 0.503732,-0.16791 1.007463,-0.503731 1.007463,-1.175373 z M 1.9253731,0.75 C 1.2537313,0.75 0.75,1.2537313 0.75,1.9253731 c 0,0.6716418 0.5037313,1.1753732 1.1753731,1.1753732 H 22.074627 C 22.746269,3.1007463 23.25,2.5970149 23.25,1.9253731 23.25,1.2537313 22.746269,0.75 22.074627,0.75 Z",
        }),
      ),
    ),
  );
}

var [ChannelHeader, ChannelHeaderKey] = BdApi.Webpack.getWithKey(BdApi.Webpack.Filters.byKeys("Icon", "Divider"));
module.exports = class MentionFilter {
  constructor(meta) {
    this.meta = meta;
  }
  start() {
    BdApi.Patcher.after(this.meta.name, ChannelHeader, ChannelHeaderKey, (_, [{toolbar}], returnValue) => {
      if (!toolbar) return;
      const Toolbar = BdApi.Utils.findInTree(
        toolbar,
        (prop) => Array.isArray(prop) && prop.some((element) => element?.key === "pins"),
        {walkable: ["props", "children"]},
      );
      if (!Toolbar) return;
      Toolbar.unshift(BdApi.React.createElement(ToolbarComponent));
    });
  }
  stop() {
    BdApi.Patcher.unpatchAll(this.meta.name);
  }
};
