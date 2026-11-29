package com.aangan.service;

import com.aangan.dao.DataRepository;
import com.aangan.model.Notice;
import java.util.List;

public interface NoticeService extends HostelService {
    List<Notice> getAllNotices();
    Notice publishNotice(Notice notice);
    boolean deleteNotice(int id);
}
