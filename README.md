## 使用方式
`homepage`目录下为网站主页、`npcpp-tutorial`目录下为npcpp教程、`npcpp-playgrouond`目录下为playground，在线编译器。使用时三个目录分别占用三个端口，用nginx统一监听8000端口，并转发到对应的端口。首先将`default`文件拷贝到`nginx`配置文件对应目录（实验时使用的是ubuntu22.04的docker容器，对应路径为`/etc/nginx/sites-available/`，可根据实际情况拷贝到相应路径）。分别进入三个目录启动服务，单独开启terminal启动对应的服务
`cd homepage; python3 -m http.server 8002`
`cd npcpp-tutorial; mkdocs serve --dev-addr=0.0.0.0:8001`
`cd npcpp-playground; npm run dev  #该命令默认使用3000端口`
`nginx`
之后在浏览器中可以通过`xxx.xxx.xxx.xxx:8000`浏览主页，`xxx.xxx.xxx.xxx:8000/DOC/`浏览教程，`xxx.xxx.xxx.xxx:8000/PLAYGROUND/`浏览和使用在线编译器,`xxx.xxx.xxx.xxx`为主机ip

也可以只启动一个terminal，将三个服务在后台启动，这种情况下关闭服务时需要通过进程号进行关闭。
```shell
cd homepage; python3 -m http.server 8002 > /tmp/http.log 2>&1 &; cd ../;
cd npcpp-tutorial; mkdocs serve --dev-addr=0.0.0.0:8001 > /tmp/mkdocs.log 2>&1 &; cd ../;
cd npcpp-playground; npm run dev > /tmp/npm.log 2>&1 &; cd ../;  #该命令默认使用3000端口
nginx
```