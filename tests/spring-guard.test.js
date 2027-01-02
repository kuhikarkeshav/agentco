const G=require("../spring-guard/rules.js"),A=require("assert");const T=(t)=>G.audit(t).findings.map(f=>f.severity[0]+":"+f.title);
const risky=`server:
  error:
    include-stacktrace: always
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/shop?useSSL=false
    username: root
    password: password123   # change me
  jpa:
    hibernate:
      ddl-auto: create
    show-sql: true
logging:
  level:
    root: DEBUG
    org.hibernate.SQL: debug
management:
  endpoints:
    web:
      exposure:
        include: "*"`;
A(T(risky).length===10);
const p=T("spring.jpa.hibernate.ddl-auto=create-drop\nspring.datasource.password=${DB_PASS:root}\nmanagement.endpoints.web.exposure.include=health,env,heapdump\nserver.shutdown=immediate\nspring.jpa.open-in-view=false\n");A(p.length===4);
const good=G.audit("spring:\n  datasource:\n    url: ${DB_URL}\n    username: ${DB_USER}\n    password: ${DB_PASSWORD}\n  jpa:\n    open-in-view: false\n    hibernate:\n      ddl-auto: validate\nlogging:\n  level:\n    root: INFO\nmanagement:\n  endpoints:\n    web:\n      exposure:\n        include: health,info\n");A(good.findings.length===0&&good.settings===7&&good.unread.length===0);
const l=T("management:\n  endpoints:\n    web:\n      exposure:\n        include:\n        - health\n        - '*'\nspring:\n  h2:\n    console:\n      enabled: true\nspring.profiles.active: dev\napp:\n  jwt:\n    secret: abc\n    token-header: Authorization\n  note: |\n    password: notreal\n  next: 1");A(l.length===4);
A(T("spring.data.mongodb.uri=mongodb://user:pw@host/db\nspring.jpa.hibernate.ddl_auto=UPDATE\nspring.security.user.password=\nx.password={cipher}abc").length===3);
A(G.audit("this is not config\n\tfoo: bar").unread.length===2);console.log("spring-guard ok");
