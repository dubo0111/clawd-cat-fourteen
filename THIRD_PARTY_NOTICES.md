# 第三方组件

源码包通过 npm 安装依赖，不内含 node_modules、平台二进制或 Clawd on Desk。具体版本及可选平台包见 package-lock.json。各组件按自身许可使用。

| 组件 | 用途 | 许可证 |
| --- | --- | --- |
| [sharp](https://github.com/lovell/sharp) 主包 | 解码、WebP 编码、校验 | Apache-2.0 |
| [libvips](https://github.com/libvips/libvips) | sharp 图像处理后端 | 本机安装的 @img/sharp-libvips 平台分发包标注 LGPL-3.0-or-later |
| [fflate](https://github.com/101arrowz/fflate) | ZIP 写入及回读 | MIT |
| detect-libc | 平台识别 | Apache-2.0 |
| semver | 版本判断 | ISC |
| @emnapi/runtime、@img/colour | 运行时及颜色处理 | MIT |
| tslib | 运行时辅助函数 | 0BSD |

如重新分发安装后的依赖或原生二进制，请一并检查对应版本及其内含库的许可证、声明和源码提供要求。项目名称中的 Clawd 仅用于说明兼容目标。
部分平台绑定同时标注 Apache-2.0、LGPL-3.0-or-later 或 MIT 的组合，具体组合按锁文件对应平台条目核对。
