# database/Dockerfile - simple sqlite holder
FROM alpine:3.18

# Add a small init script
COPY init.sh /init.sh
RUN chmod +x /init.sh && mkdir -p /data /opt/init

# Copy initial DB files into /opt/init so we can copy to volume on first start
COPY . /opt/init

VOLUME ["/data"]

EXPOSE 0
CMD ["/init.sh"]
